import ThemeToggle from './ThemeToggle'

export default function Header() {
  return (
    <header style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Visual QA AI Agent</h2>
        <ThemeToggle />
      </div>
    </header>
  )
}
