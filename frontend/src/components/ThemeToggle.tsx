import { useTheme } from '../context/ThemeContext'

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <div style={{ display: 'flex', gap: '0.5rem' }}>
      <button 
        onClick={() => setTheme('light')}
        style={{ fontWeight: theme === 'light' ? 'bold' : 'normal' }}
      >
        Light
      </button>
      <button 
        onClick={() => setTheme('dark')}
        style={{ fontWeight: theme === 'dark' ? 'bold' : 'normal' }}
      >
        Dark
      </button>
      <button 
        onClick={() => setTheme('system')}
        style={{ fontWeight: theme === 'system' ? 'bold' : 'normal' }}
      >
        System
      </button>
    </div>
  )
}
