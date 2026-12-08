/** Shows until the WebGL context is actually created (real state, no fake percentage). */
export default function LoadingScreen({ done }: { done: boolean }) {
  return (
    <div className={`loader ${done ? 'out' : ''}`} role="status" aria-live="polite" aria-hidden={done}>
      <p className="loader-t">Initialising scene</p>
      <div className="loader-bar"><div /></div>
    </div>
  )
}
