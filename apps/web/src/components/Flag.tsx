export default function Flag({ code, size = '7rem' }: { code: string; size?: string }) {
  return (
    <span
      className={`fi fi-${code} rounded shadow-lg`}
      style={{ fontSize: size }}
      role="img"
      aria-label="Flag"
    />
  )
}