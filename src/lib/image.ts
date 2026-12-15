const TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_SIDE = 600 // px

export const IMAGE_ACCEPT = TYPES.join(',')

/**
 * Reads an image file as a PNG data URL, shrunk so that it fits in
 * localStorage. PNG keeps a transparent background. Throws if it can't be read.
 */
export async function readImage(file: File): Promise<string> {
  if (!TYPES.includes(file.type)) throw new Error('Unsupported image type')

  const image = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is not available')
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return canvas.toDataURL('image/png')
}
