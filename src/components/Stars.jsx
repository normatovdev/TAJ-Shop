const Stars = ({ rating }) => {
  const percent = (Math.max(0, Math.min(5, rating)) / 5) * 100

  return (
    <span className="relative inline-block text-base leading-none">
      <span className="text-gray-300">★★★★★</span>
      <span className="absolute left-0 top-0 overflow-hidden whitespace-nowrap text-yellow-500" style={{ width: `${percent}%` }}>
        ★★★★★
      </span>
    </span>
  )
}

export default Stars