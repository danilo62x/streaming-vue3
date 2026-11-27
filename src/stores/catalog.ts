import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Title, Subscriber, TitleType, Maturity } from '@/data/types'
import { titles as seedTitles, subscribers as seedSubscribers, genres } from '@/data/mock'

export interface NewTitleInput {
  name: string
  type: TitleType
  genres: string[]
  year: number
  maturity: Maturity
  rating: number
  runtime?: number
  synopsis: string
  tagline?: string
  status?: Title['status']
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

// Curated Unsplash cinema set (mirrors IMG.cinema in mock.ts).
const _CINEMA = ['1440404653325-ab127d49abc1', '1524985069026-dd778a71c7b4', '1536440136628-849c177e76a1', '1485846234645-a62644f84728', '1517604931442-7e0c8ed2963c', '1542204165-65bf26472b9b', '1489599849927-2ee91cede3ba', '1478720568477-152d9b164e26', '1518676590629-3dcbd9c5a5c9', '1688678004647-945d5aaf91c1', '1595769816263-9b910be24d5f']
function _imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h }
function _newImg(seed: string, w: number, h: number): string { const id = _CINEMA[_imgHash(seed) % _CINEMA.length]; return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format` }

/**
 * Catalog store — seeded from the static mock but mutable so the admin area can
 * add / edit / publish titles. Only admin mutations are persisted (the seed is
 * re-applied on load and overridden by any persisted changes).
 */
export const useCatalogStore = defineStore(
  'catalog',
  () => {
    const titles = ref<Title[]>(seedTitles)
    const subscribers = ref<Subscriber[]>(seedSubscribers)

    function getTitle(slug: string): Title | undefined {
      return titles.value.find((t) => t.slug === slug)
    }

    function addTitle(input: NewTitleInput): Title {
      const id = Math.max(0, ...titles.value.map((t) => t.id)) + 1
      let slug = slugify(input.name) || `titulo-${id}`
      if (titles.value.some((t) => t.slug === slug)) slug = `${slug}-${id}`
      const genreIcon = genres.find((g) => g.slug === input.genres[0])?.icon
      void genreIcon
      const title: Title = {
        id,
        slug,
        name: input.name,
        type: input.type,
        genres: input.genres,
        year: input.year,
        maturity: input.maturity,
        synopsis: input.synopsis,
        tagline: input.tagline ?? '',
        poster: _newImg(`st-poster-new-${id}`, 360, 540),
        backdrop: _newImg(`st-back-new-${id}`, 1280, 720),
        rating: input.rating,
        runtime: input.type === 'movie' ? input.runtime : undefined,
        seasons: input.type === 'series' ? [] : undefined,
        cast: [],
        director: '—',
        status: input.status ?? 'draft',
        addedAt: new Date().toISOString(),
      }
      titles.value = [title, ...titles.value]
      return title
    }

    function updateTitle(slug: string, patch: Partial<Title>) {
      titles.value = titles.value.map((t) => (t.slug === slug ? { ...t, ...patch } : t))
    }

    function publish(slug: string, published = true) {
      updateTitle(slug, { status: published ? 'published' : 'draft' })
    }

    function removeTitle(slug: string) {
      titles.value = titles.value.filter((t) => t.slug !== slug)
    }

    return {
      titles,
      subscribers,
      getTitle,
      addTitle,
      updateTitle,
      publish,
      removeTitle,
    }
  },
  {
    persist: {
      key: 'st-catalog',
      // Persist the full title list so admin edits survive reloads.
      pick: ['titles'],
    },
  }
)
