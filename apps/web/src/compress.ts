import { LIMITS } from '@guess-wh/shared'

// Downscale in the browser first: much smaller upload, same result after server processing
export async function shrinkPhoto(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, LIMITS.PHOTO_MAX_SIDE_PX / Math.max(bitmap.width, bitmap.height))
    const w = Math.round(bitmap.width * scale)
    const h = Math.round(bitmap.height * scale)

    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, w, h)
    bitmap.close()

    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.9))
    return blob ? new File([blob], 'card.jpg', { type: 'image/jpeg' }) : file
  } catch {
    return file // browser can't decode it: send the original and let the server handle it
  }
}