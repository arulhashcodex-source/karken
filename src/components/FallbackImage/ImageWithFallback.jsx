import { useEffect, useState } from "react"
import localforage from "localforage"

// -------------------------------
// Cached Image Loader
// -------------------------------
async function loadCachedImage(url) {
    if (!url) return null

    const cached = await localforage.getItem(url)
    if (cached) return URL.createObjectURL(cached)

    const res = await fetch(url)
    const blob = await res.blob()
    await localforage.setItem(url, blob)

    return URL.createObjectURL(blob)
}

// -------------------------------
// Hook: useCachedImage
// -------------------------------
function useCachedImage(url) {
    const [src, setSrc] = useState(null)

    useEffect(() => {
        if (!url) return
        let objectUrl

        loadCachedImage(url).then((result) => {
            objectUrl = result
            setSrc(result)
        })

        return () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl)
        }
    }, [url])

    return src
}

// -------------------------------
// ImageWithFallback (FIXED)
// -------------------------------
export default function ImageWithFallback({
    src,
    fallbackSrc = "/placeholder.svg",
    name,
    size = 25,
    alt,
    onClick,
    className = "",
}) {
    const cached = useCachedImage(src || fallbackSrc)
    const [error, setError] = useState(false)
    const letter = name?.[0]?.toUpperCase() || "?"

    return (
        <div
            onClick={onClick}
            className={`inline-flex items-center justify-center rounded-full ${className}`}
            style={{ width: size, height: size }}
        >
            {/* Loading */}
            {!cached && (
                <div
                    className="animate-pulse rounded-full bg-gray-300"
                    style={{ width: size, height: size }}
                />
            )}

            {/* Error fallback */}
            {cached && error && (
                <div
                    className="rounded-full flex items-center justify-center text-white"
                    style={{
                        width: size,
                        height: size,
                        fontSize: size / 2,
                        backgroundColor: "#8fe7b7",
                    }}
                >
                    {letter}
                </div>
            )}

            {/* Image */}
            {cached && !error && (
                <img
                    src={cached}
                    alt={alt || name}
                    loading="lazy"
                    onError={() => setError(true)}
                    style={{
                        width: size,
                        height: size,
                        borderRadius: "50%",
                        objectFit: "cover",
                    }}
                    className="rounded-full object-cover"
                />
            )}
        </div>
    )
}
