import { useState } from 'react'

interface Props {
  src: string
  alt: string
  className?: string // wrapper, always
  loadingClassName?: string // wrapper size while nothing has loaded yet
  imgClassName?: string
}

/** Shows a shimmering placeholder, then fades the photo in from a blur. */
export default function SmartImage({ src, alt, className = '', loadingClassName = '', imgClassName = '' }: Props) {
  const [loaded, setLoaded] = useState(false)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const failed = failedSrc === src

  return (
    <span className={`relative block ${className} ${loaded && !failed ? '' : loadingClassName}`}>
      {!loaded && !failed && (
        <span aria-hidden className="absolute inset-0 flex animate-pulse items-center justify-center rounded bg-slate-700 text-3xl">
          🖼️
        </span>
      )}
      {failed ? (
        <span role="alert" className="flex size-full items-center justify-center p-3 text-center text-sm font-bold text-slate-400">
          Couldn't load the photo
        </span>
      ) : (
        <img
          src={src}
          alt={alt}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailedSrc(src)}
          className={`rounded transition-[opacity,filter] duration-700 ${
            loaded ? `opacity-100 blur-none ${imgClassName}` : 'absolute inset-0 size-full opacity-0 blur-lg'
          }`}
        />
      )}
    </span>
  )
}