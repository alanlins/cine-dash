import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { I18nProvider } from '@/i18n/I18nProvider'
import { Header } from './Header'

function renderHeader(path = '/', lang: 'en-US' | 'pt-BR' = 'en-US') {
  return render(
    <I18nProvider initialLanguage={lang}>
      <MemoryRouter initialEntries={[path]}>
        <Header />
      </MemoryRouter>
    </I18nProvider>,
  )
}

describe('Header', () => {
  it('renders the logo and navigation links', () => {
    renderHeader()
    expect(screen.getByText('CineDash')).toBeInTheDocument()
    for (const name of ['Dashboard', 'Top Rated', 'Popular', 'Search']) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument()
    }
  })

  it('marks only the current page as active', () => {
    renderHeader('/popular')
    expect(screen.getByRole('link', { name: 'Popular' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current')
  })

  it('switches the language and remembers it', async () => {
    renderHeader()
    await userEvent.click(screen.getByRole('button', { name: 'Ver em português' }))
    expect(screen.getByRole('link', { name: 'Melhores' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('pt-BR')
    expect(window.localStorage.getItem('cinedash.lang')).toBe('pt-BR')
  })
})
