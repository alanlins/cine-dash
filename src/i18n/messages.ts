import type { Language } from '@/types'

const en = {
  'nav.dashboard': 'Dashboard',
  'nav.topRated': 'Top Rated',
  'nav.popular': 'Popular',
  'nav.search': 'Search',
  'nav.main': 'Main navigation',
  'lang.switch': 'Ver em português',
  'lang.short': 'PT',

  'media.movie': 'Movies',
  'media.tv': 'TV Shows',
  'window.day': 'Today',
  'window.week': 'This Week',

  'dashboard.title': 'Dashboard',
  'dashboard.trending': 'Trending',
  'dashboard.genres': 'Genre distribution',
  'dashboard.genresHint': 'Across the {count} most popular {media} on TMDB right now',
  'dashboard.byYear': 'Average rating by release year',
  'dashboard.byYearHint': 'Same sample, only years with at least one title',
  'dashboard.titles': 'Titles',
  'dashboard.avgRating': 'Avg rating',
  'dashboard.chartsError': 'Could not load the charts.',

  'filters.title': 'Filters',
  'filters.type': 'Type',
  'filters.genre': 'Genre',
  'filters.year': 'Year',
  'filters.allGenres': 'All genres',
  'filters.allYears': 'All years',

  'topRated.title': 'Top Rated',
  'topRated.subtitle': 'Ranked by TMDB user vote average (minimum {min} votes to qualify)',
  'popular.title': 'Most Popular',
  'popular.subtitle': 'Ranked by TMDB popularity (views, votes and watchlist activity)',
  'list.empty': 'No results found with the current filters',
  'list.loadMore': 'Load more',
  'list.loading': 'Loading…',
  'list.showing': 'Showing {shown} of {total}',
  'list.votes': '{count} votes',

  'search.title': 'Search',
  'search.placeholder': 'Search for movies or TV shows…',
  'search.label': 'Search term',
  'search.clear': 'Clear search',
  'search.prompt': 'Type a title to search movies and TV shows',
  'search.noResults': 'No results found for "{query}"',
  'search.found': '{total} results',

  'details.back': 'Back',
  'details.genres': 'Genres',
  'details.overview': 'Overview',
  'details.noOverview': 'No overview available.',
  'details.stats': 'Stats',
  'details.voteCount': 'Vote count',
  'details.popularity': 'Popularity',
  'details.seasons': '{count} seasons',
  'details.minutes': '{count} min',
  'details.cast': 'Cast',
  'details.trailer': 'Watch trailer',
  'details.notFound': 'Title not found',

  'common.noPoster': 'No poster',
  'common.noImage': 'No image',
  'common.na': 'N/A',

  'error.title': 'Something went wrong',
  'error.retry': 'Try again',
  'error.keyIntro': 'To use CineDash, you need to set up your TMDB API key:',
  'error.keyStep1': 'Get a free API key from https://www.themoviedb.org/settings/api',
  'error.keyStep2': 'Create a .env file in the project root',
  'error.keyStep3': 'Add: VITE_TMDB_API_KEY=your_key_here',
  'error.keyStep4': 'Restart the development server',

  'footer.tmdb': 'Data and images from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.',
  'meta.title': 'CineDash: movie and TV stats',
} as const

export type MessageKey = keyof typeof en

const pt: Record<MessageKey, string> = {
  'nav.dashboard': 'Painel',
  'nav.topRated': 'Melhores',
  'nav.popular': 'Populares',
  'nav.search': 'Busca',
  'nav.main': 'Navegação principal',
  'lang.switch': 'View in English',
  'lang.short': 'EN',

  'media.movie': 'Filmes',
  'media.tv': 'Séries',
  'window.day': 'Hoje',
  'window.week': 'Esta semana',

  'dashboard.title': 'Painel',
  'dashboard.trending': 'Em alta',
  'dashboard.genres': 'Distribuição por gênero',
  'dashboard.genresHint': 'Entre {count} {media} mais populares no TMDB agora',
  'dashboard.byYear': 'Nota média por ano de lançamento',
  'dashboard.byYearHint': 'Mesma amostra, só anos com pelo menos um título',
  'dashboard.titles': 'Títulos',
  'dashboard.avgRating': 'Nota média',
  'dashboard.chartsError': 'Não foi possível carregar os gráficos.',

  'filters.title': 'Filtros',
  'filters.type': 'Tipo',
  'filters.genre': 'Gênero',
  'filters.year': 'Ano',
  'filters.allGenres': 'Todos os gêneros',
  'filters.allYears': 'Todos os anos',

  'topRated.title': 'Mais bem avaliados',
  'topRated.subtitle': 'Ordenados pela nota média dos usuários do TMDB (mínimo de {min} votos)',
  'popular.title': 'Mais populares',
  'popular.subtitle': 'Ordenados pela popularidade no TMDB (visitas, votos e listas)',
  'list.empty': 'Nenhum resultado com os filtros atuais',
  'list.loadMore': 'Carregar mais',
  'list.loading': 'Carregando…',
  'list.showing': 'Mostrando {shown} de {total}',
  'list.votes': '{count} votos',

  'search.title': 'Busca',
  'search.placeholder': 'Busque filmes ou séries…',
  'search.label': 'Termo de busca',
  'search.clear': 'Limpar busca',
  'search.prompt': 'Digite um título para buscar filmes e séries',
  'search.noResults': 'Nenhum resultado para "{query}"',
  'search.found': '{total} resultados',

  'details.back': 'Voltar',
  'details.genres': 'Gêneros',
  'details.overview': 'Sinopse',
  'details.noOverview': 'Sinopse não disponível.',
  'details.stats': 'Números',
  'details.voteCount': 'Votos',
  'details.popularity': 'Popularidade',
  'details.seasons': '{count} temporadas',
  'details.minutes': '{count} min',
  'details.cast': 'Elenco',
  'details.trailer': 'Ver trailer',
  'details.notFound': 'Título não encontrado',

  'common.noPoster': 'Sem pôster',
  'common.noImage': 'Sem imagem',
  'common.na': 'N/D',

  'error.title': 'Algo deu errado',
  'error.retry': 'Tentar de novo',
  'error.keyIntro': 'Para usar o CineDash, configure a sua chave da API do TMDB:',
  'error.keyStep1': 'Crie uma chave gratuita em https://www.themoviedb.org/settings/api',
  'error.keyStep2': 'Crie um arquivo .env na raiz do projeto',
  'error.keyStep3': 'Adicione: VITE_TMDB_API_KEY=sua_chave',
  'error.keyStep4': 'Reinicie o servidor de desenvolvimento',

  'footer.tmdb': 'Dados e imagens do TMDB. Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.',
  'meta.title': 'CineDash: números de filmes e séries',
}

export const messages: Record<Language, Record<MessageKey, string>> = {
  'en-US': en,
  'pt-BR': pt,
}

export function format(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match))
}
