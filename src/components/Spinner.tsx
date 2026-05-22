import './Spinner.css'

interface SpinnerProps {
  fullscreen?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export default function Spinner({ fullscreen = false, size = 'md' }: SpinnerProps) {
  if (fullscreen) {
    return (
      <div className="spinner-overlay">
        <div className={`spinner spinner--${size}`} />
      </div>
    )
  }
  return <div className={`spinner spinner--${size}`} />
}
