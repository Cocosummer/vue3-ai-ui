import { onBeforeUnmount, onMounted, ref } from 'vue'

export interface SmartImageOptions {
    baseUrl: string
    widthSteps?: number[]
    rootMargin?: string
}

const DEFAULT_STEPS = [320, 640, 960, 1280, 1920, 2560]

function pickBestWidth (containerCssWidth: number, dpr: number, steps: number[]) {
    const physicalWidth = containerCssWidth * dpr
    return steps.find((w) => w >= physicalWidth) ?? steps[steps.length - 1]!
}

export function useSmartImage (options: SmartImageOptions) {
    const containerRef = ref<HTMLElement | null>(null)
    const imageSrc = ref('')
    const isLoaded = ref(false)
    const isInView = ref(false)

    const steps = options.widthSteps ?? DEFAULT_STEPS
    let intersectionObserver: IntersectionObserver | null = null
    let resizeObserver: ResizeObserver | null = null
    let rafId: number | null = null
    let lastWidth = 0

    function buildUrl (width: number) {
        const sep = options.baseUrl.includes('?') ? '&' : '?'
        return `${options.baseUrl}${sep}w=${width}`
    }

    function computeAndApplyWidth () {
        if (!containerRef.value || !isInView.value) return
        const cssWidth = containerRef.value.getBoundingClientRect().width
        if (cssWidth <= 0) return
        if (Math.abs(cssWidth - lastWidth) < 2) return
        lastWidth = cssWidth

        const dpr = window.devicePixelRatio || 1
        const nextSrc = buildUrl(pickBestWidth(cssWidth, dpr, steps))
        if (nextSrc !== imageSrc.value) {
            imageSrc.value = nextSrc
            isLoaded.value = false
        }
    }

    function scheduleResize () {
        if (rafId !== null) return
        rafId = requestAnimationFrame(() => {
            rafId = null
            computeAndApplyWidth()
        })
    }

    function startResizeObservation () {
        if (!containerRef.value || resizeObserver) return
        resizeObserver = new ResizeObserver(scheduleResize)
        resizeObserver.observe(containerRef.value)
    }

    function onImageLoad () {
        isLoaded.value = true
    }

    onMounted(() => {
        if (!containerRef.value) return

        if (!('IntersectionObserver' in window)) {
            isInView.value = true
            computeAndApplyWidth()
            startResizeObservation()
            return
        }

        intersectionObserver = new IntersectionObserver((entries) => {
            const entry = entries[0]
            if (!entry || !entry.isIntersecting) return

            isInView.value = true
            computeAndApplyWidth()
            intersectionObserver?.disconnect()
            intersectionObserver = null
            startResizeObservation()
        }, { rootMargin: options.rootMargin ?? '200px 0px' })

        intersectionObserver.observe(containerRef.value)
    })

    onBeforeUnmount(() => {
        if (rafId !== null) {
            cancelAnimationFrame(rafId)
            rafId = null
        }
        intersectionObserver?.disconnect()
        intersectionObserver = null
        resizeObserver?.disconnect()
        resizeObserver = null
    })

    return { containerRef, imageSrc, isLoaded, isInView, onImageLoad }
}