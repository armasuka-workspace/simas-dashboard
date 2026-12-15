<script setup lang="ts">
/**
 * SchoolMap - "Persebaran Pengguna Sekolah" (Figma "maps-persebaran-sekolah").
 * Leaflet on OpenStreetMap tiles, with the library's own pieces (pins, zoom control, popup) restyled in the SIMAS
 * tokens. Markers come from `schools`; the province filter comes from wilayah.id.
 * Layers button from the design is left out until the PRD says what it should switch.
 */
import 'leaflet/dist/leaflet.css'
import type { LayerGroup, Map as LeafletMap, Marker, Popup } from 'leaflet'
import searchIcon from '~/assets/icons/search.svg'
import filterIcon from '~/assets/icons/map-filter.svg'
import locationIcon from '~/assets/icons/map-location.svg'
import schoolIcon from '~/assets/icons/stat-school.svg'
import type { MapSchool } from '~/composables/useBeranda'
import { SEARCH_MIN_LENGTH } from '~/composables/useSearchTerm'
import { MAP_TILE_URL } from '~~/shared/map'

interface Props {
  schools: readonly MapSchool[]
}

const props = defineProps<Props>()

type LeafletModule = typeof import('leaflet')

const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
const INDONESIA_BOUNDS: [[number, number], [number, number]] = [[-11.2, 94.5], [6.3, 141.2]]
/** The barrier: Indonesia plus a small margin. The map cannot be dragged out of it, nor zoomed out past the whole country. */
const INDONESIA_BARRIER: [[number, number], [number, number]] = [[-12.5, 93], [8, 143]]
/** The pin is inline svg so its colors come from CSS tokens (see `.school-pin` below); every pin has the same size. Static markup, no data in it. */
const PIN_WIDTH = 26
const PIN_HEIGHT = 34
const PIN_HTML = '<svg viewBox="0 0 32 42" width="100%" height="100%" aria-hidden="true"><ellipse class="school-pin__ring" cx="16" cy="39" rx="7" ry="2.5" /><ellipse class="school-pin__shadow" cx="16" cy="39" rx="7" ry="2.5" /><path class="school-pin__body" d="M16 1C8.3 1 2 7.2 2 14.8 2 25 16 40 16 40s14-15 14-25.2C30 7.2 23.7 1 16 1z" /><path class="school-pin__shine" d="M8.5 11.5C9.6 7.6 13 5 16 5c-3.6 1.2-5.6 3.6-6.3 7.3z" /><circle class="school-pin__dot" cx="16" cy="14.5" r="5" /></svg>'

const { provinces, status: provinceStatus, nameOf, load: loadProvinces } = useWilayah()

const frameEl = ref<HTMLElement | null>(null)
const canvasEl = ref<HTMLElement | null>(null)
const toolbarEl = ref<HTMLElement | null>(null)

const query = ref('')
const { term, tooShort, flush: flushSearch } = useSearchTerm(query)
const searchOpen = ref(false)
const filterOpen = ref(false)
const provinceFilter = ref('')
const selectedId = ref<string | null>(null)

// Leaflet objects are not reactive on purpose.
let L: LeafletModule | null = null
let map: LeafletMap | null = null
let layer: LayerGroup | null = null
/** The one popup of the map: a new one is made for each selected school */
let popup: Popup | null = null
let resizeObserver: ResizeObserver | null = null
/** The first render drops the pins in; later renders (province filter) just appear */
let entering = true
const markers = new Map<string, Marker>()

const visibleSchools = computed(() =>
  provinceFilter.value ? props.schools.filter(s => s.provinceCode === provinceFilter.value) : props.schools
)

const searchResults = computed(() => {
  const q = term.value.toLowerCase()
  if (!q) return []
  return visibleSchools.value
    .filter(s => `${s.name} ${s.area} ${nameOf(s.provinceCode) ?? ''}`.toLowerCase().includes(q))
    .slice(0, 6)
})

const schoolCount = (code: string) => props.schools.filter(s => s.provinceCode === code).length
const provinceLabel = (code: string, name: string) => {
  const count = schoolCount(code)
  return count > 0 ? `${name} (${count})` : name
}

const emptyMessage = computed(() => {
  if (visibleSchools.value.length > 0) return ''
  const name = nameOf(provinceFilter.value)
  return name ? `Belum ada sekolah di ${name}.` : 'Belum ada sekolah dengan koordinat.'
})

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ---------- map ----------

/** The widest view allowed is the one that shows the whole country; it depends on the size of the map, so it is redone on resize */
const lockToIndonesia = () => {
  if (!L || !map) return
  map.setMinZoom(map.getBoundsZoom(INDONESIA_BOUNDS, false, L.point(8, 8)))
}

const fitAll = () => {
  if (!map) return
  const points = visibleSchools.value.map(s => [s.lat, s.lng] as [number, number])
  const animate = !prefersReducedMotion()
  if (provinceFilter.value && points.length > 0) {
    map.fitBounds(points, { padding: [48, 48], maxZoom: 8, animate })
  } else {
    map.fitBounds(INDONESIA_BOUNDS, { padding: [8, 8], animate })
  }
}

/** The pin's popup shows the school: name, area, province, coordinates (and the photo when the backend has one) */
const popupFor = (school: MapSchool): HTMLElement => {
  const el = (tag: string, className: string, text?: string) => {
    const node = document.createElement(tag)
    node.className = className
    if (text !== undefined) node.textContent = text
    return node
  }
  const row = (label: string, value: string) => {
    const wrap = el('div', 'school-popup__row')
    wrap.append(el('dt', 'school-popup__label', label), el('dd', 'school-popup__value', value))
    return wrap
  }

  const root = el('div', 'school-popup')
  const head = el('div', 'school-popup__head')
  const thumb = el('span', 'school-popup__thumb')
  const img = document.createElement('img')
  if (school.photoUrl) {
    img.src = school.photoUrl
    img.alt = `Gedung ${school.name}`
    img.className = 'school-popup__photo'
  } else {
    img.src = schoolIcon
    img.alt = ''
    img.width = 20
    img.height = 20
  }
  thumb.append(img)
  const text = el('div', 'school-popup__text')
  text.append(el('p', 'school-popup__name', school.name), el('p', 'school-popup__area', school.area))
  head.append(thumb, text)

  const details = el('dl', 'school-popup__details')
  details.append(row('Provinsi', nameOf(school.provinceCode) ?? '-'), row('Koordinat', formatCoordinates(school.lat, school.lng)))
  root.append(head, details)
  return root
}

/** Zoom level a selected school is shown at (never zooms out if the map is already closer) */
const SELECT_ZOOM = 10
/** Above this zoom the outline fades out: it is simplified (country level), so up close it would drift off the real coastline */
const OUTLINE_MAX_ZOOM = 8.5

const markSelected = () => {
  for (const [id, marker] of markers) marker.getElement()?.classList.toggle('is-selected', id === selectedId.value)
}

/** Selecting a school (pin click, keyboard, or search) flies the map to it and opens its popup */
const select = (id: string | null) => {
  selectedId.value = id
  if (!map || !L) return
  if (!id) {
    map.closePopup()
    markSelected()
    return
  }
  const school = props.schools.find(s => s.id === id)
  if (!school) return

  const target: [number, number] = [school.lat, school.lng]
  const zoom = Math.max(map.getZoom(), SELECT_ZOOM)
  if (prefersReducedMotion()) map.setView(target, zoom, { animate: false })
  else map.flyTo(target, zoom, { duration: 0.8 })

  // No autopan: the map is centered on the pin already, so the popup above it has room
  popup = L.popup({ maxWidth: 240, autoPan: false, offset: [0, -PIN_HEIGHT + 6] })
    .setLatLng(target)
    .setContent(popupFor(school))
  map.openPopup(popup)
  markers.get(id)?.closeTooltip()
  markSelected()
}

const renderMarkers = () => {
  if (!L || !map || !layer) return
  const leaflet = L
  layer.clearLayers()
  markers.clear()
  const rank = new Map([...visibleSchools.value].sort((x, y) => y.users - x.users).map((school, i) => [school.id, i]))
  for (const school of visibleSchools.value) {
    const marker = leaflet.marker([school.lat, school.lng], {
      icon: leaflet.divIcon({
        className: 'school-pin',
        html: PIN_HTML,
        iconSize: [PIN_WIDTH, PIN_HEIGHT],
        iconAnchor: [PIN_WIDTH / 2, PIN_HEIGHT - 2],
        tooltipAnchor: [0, -PIN_HEIGHT + 6]
      }),
      title: school.name,
      alt: school.name,
      keyboard: true
    })
    marker.bindTooltip(school.name, { direction: 'top', className: 'school-tip', opacity: 1 })
    marker.on('click', () => select(school.id))
    marker.addTo(layer)
    const el = marker.getElement()
    el?.setAttribute('role', 'button')
    el?.setAttribute('aria-label', school.name)
    if (entering) {
      el?.classList.add('is-entering')
      el?.style.setProperty('--i', String(rank.get(school.id) ?? 0))
    }
    markers.set(school.id, marker)
  }
  entering = false
  markSelected()
}

/** "Show all schools" as a Leaflet control: it stacks right above the zoom buttons and looks like them */
const addLocateControl = (leaflet: LeafletModule, target: LeafletMap) => {
  const Locate = leaflet.Control.extend({
    onAdd() {
      const bar = leaflet.DomUtil.create('div', 'leaflet-bar leaflet-control school-locate')
      const button = leaflet.DomUtil.create('a', 'school-locate__btn', bar)
      button.href = '#'
      button.setAttribute('role', 'button')
      button.setAttribute('aria-label', 'Tampilkan semua sekolah')
      button.title = 'Tampilkan semua sekolah'
      const img = document.createElement('img')
      img.src = locationIcon
      img.alt = ''
      img.width = 16
      img.height = 16
      button.append(img)
      leaflet.DomEvent.disableClickPropagation(bar)
      leaflet.DomEvent.on(button, 'click', (event: Event) => {
        leaflet.DomEvent.preventDefault(event)
        fitAll()
      })
      return bar
    }
  })
  new Locate({ position: 'bottomright' }).addTo(target)
}

// ---------- search & filter ----------

const pick = (school: MapSchool) => {
  query.value = school.name
  searchOpen.value = false
  select(school.id)
}

const submitSearch = () => {
  flushSearch()
  const first = searchResults.value[0]
  if (first) pick(first)
}

const onSearchFocusOut = (event: FocusEvent) => {
  const next = event.relatedTarget as Node | null
  if (!next || !(event.currentTarget as HTMLElement).contains(next)) searchOpen.value = false
}

const onPointerDown = (event: PointerEvent) => {
  if (filterOpen.value && toolbarEl.value && !toolbarEl.value.contains(event.target as Node)) filterOpen.value = false
}

/** Arrow keys move between the search field and the results (the results are plain buttons, so Tab works too) */
const onSearchArrow = (event: KeyboardEvent) => {
  const form = event.currentTarget as HTMLElement
  const stops = [...form.querySelectorAll<HTMLElement>('.search__input, .search__item')]
  const at = stops.indexOf(document.activeElement as HTMLElement)
  const next = stops[at + (event.key === 'ArrowDown' ? 1 : -1)]
  if (next) {
    event.preventDefault()
    next.focus()
  }
}

// The filter panel takes focus when it opens; Escape gives it back to the filter button
const filterBtnEl = ref<HTMLButtonElement | null>(null)
const provinceListEl = ref<HTMLElement | null>(null)
watch(filterOpen, (open) => {
  const checked = open ? provinceListEl.value?.querySelector<HTMLInputElement>('input:checked') : null
  checked?.focus()
  checked?.scrollIntoView({ block: 'nearest' })
}, { flush: 'post' })

const closeOverlays = () => {
  if (filterOpen.value) filterBtnEl.value?.focus()
  filterOpen.value = false
  searchOpen.value = false
  select(null)
}

watch(visibleSchools, () => {
  if (selectedId.value && !visibleSchools.value.some(s => s.id === selectedId.value)) select(null)
  renderMarkers()
  fitAll()
})

onMounted(async () => {
  // Province names are shown in the popup and listed in the filter.
  void loadProvinces()

  const mod = (await import('leaflet')) as LeafletModule & { default?: LeafletModule }
  L = mod.default ?? mod
  if (!canvasEl.value) return

  map = L.map(canvasEl.value, {
    zoomControl: false, // added below, so it can sit under the attribution
    attributionControl: false,
    minZoom: 3, // raised to the country-wide view by `lockToIndonesia`
    maxZoom: 16,
    zoomSnap: 0.5,
    // The map sits in a scrolling page: the wheel scrolls the page, zoom stays on the buttons, pinch and double click
    scrollWheelZoom: false,
    maxBounds: INDONESIA_BARRIER,
    maxBoundsViscosity: 1
  })
  L.control.attribution({ prefix: false, position: 'bottomright' }).addTo(map)
  L.tileLayer(MAP_TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map)
  L.control.zoom({ position: 'bottomright', zoomInTitle: 'Perbesar peta', zoomOutTitle: 'Perkecil peta' }).addTo(map)
  addLocateControl(L, map)
  // The outline of Indonesia (Natural Earth, public domain; a separate chunk, loaded after the map is up).
  // Not interactive, so clicks and drags go through to the map; drawn under the pins.
  const leaflet = L
  void import('~/assets/geo/indonesia.json').then((outline) => {
    if (!map) return
    leaflet.geoJSON(outline.default as Parameters<LeafletModule['geoJSON']>[0], {
      interactive: false,
      style: { className: 'indonesia-border', fill: false, weight: 1.5 }
    }).addTo(map)
  })
  layer = L.layerGroup().addTo(map)
  const syncOutline = () => canvasEl.value?.classList.toggle('map__canvas--close', (map?.getZoom() ?? 0) > OUTLINE_MAX_ZOOM)
  map.on('zoomend', syncOutline)
  map.on('popupclose', (event) => {
    if (event.popup !== popup) return
    popup = null
    selectedId.value = null
    markSelected()
  })

  // The sidebar collapsing changes the width of the map.
  if (frameEl.value) {
    resizeObserver = new ResizeObserver(() => {
      map?.invalidateSize()
      lockToIndonesia()
    })
    resizeObserver.observe(frameEl.value)
  }
  document.addEventListener('pointerdown', onPointerDown)

  lockToIndonesia()
  renderMarkers()
  fitAll()
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  resizeObserver?.disconnect()
  map?.remove()
  map = null
  layer = null
  popup = null
  markers.clear()
})
</script>

<template>
  <section class="map-card" aria-labelledby="map-title" @keydown.esc="closeOverlays">
    <h2 id="map-title" class="map-card__title">Persebaran Pengguna Sekolah</h2>

    <div ref="frameEl" class="map">
      <div ref="canvasEl" class="map__canvas" role="region" aria-label="Peta persebaran sekolah"></div>

      <div ref="toolbarEl" class="map__toolbar">
        <form
          class="search"
          role="search"
          @submit.prevent="submitSearch"
          @focusout="onSearchFocusOut"
          @keydown.down="onSearchArrow"
          @keydown.up="onSearchArrow"
        >
          <img :src="searchIcon" alt="" width="18" height="18" />
          <input
            v-model="query"
            class="search__input"
            type="search"
            name="school-search"
            placeholder="Cari sekolah..."
            aria-label="Cari sekolah"
            autocomplete="off"
            @focus="searchOpen = true"
            @input="searchOpen = true"
          />
          <div v-if="searchOpen && (term || tooShort)" class="search__panel">
            <p v-if="tooShort" class="search__empty">Ketik minimal {{ SEARCH_MIN_LENGTH }} huruf nama sekolah.</p>
            <ul v-else-if="searchResults.length > 0" class="search__list">
              <li v-for="school in searchResults" :key="school.id">
                <button type="button" class="search__item" @click="pick(school)">
                  <span class="search__item-name">{{ school.name }}</span>
                  <span class="search__item-area">{{ school.area }}</span>
                </button>
              </li>
            </ul>
            <p v-else class="search__empty">Sekolah tidak ditemukan.</p>
          </div>
          <p class="sr-only" role="status">
            {{ searchOpen && term ? (searchResults.length > 0 ? `${searchResults.length} sekolah ditemukan` : 'Sekolah tidak ditemukan') : '' }}
          </p>
        </form>

        <button
          ref="filterBtnEl"
          type="button"
          class="filter"
          :class="{ 'filter--active': provinceFilter }"
          :aria-expanded="filterOpen"
          aria-controls="map-filter-panel"
          :aria-label="provinceFilter ? 'Filter provinsi (aktif)' : 'Filter provinsi'"
          @click="filterOpen = !filterOpen"
        >
          <img :src="filterIcon" alt="" width="42" height="42" />
        </button>

        <div v-if="filterOpen" id="map-filter-panel" class="filter-panel">
          <!-- Radio list, not a <select>: the browser draws a select's popup outside the page, so it spilled past the map -->
          <fieldset class="filter-panel__group" :disabled="provinceStatus !== 'ready'">
            <legend class="filter-panel__label">Provinsi</legend>
            <div ref="provinceListEl" class="filter-panel__list">
              <label class="filter-panel__option">
                <input v-model="provinceFilter" class="filter-panel__radio" type="radio" name="map-province" value="" />
                Semua provinsi
              </label>
              <label v-for="province in provinces" :key="province.code" class="filter-panel__option">
                <input v-model="provinceFilter" class="filter-panel__radio" type="radio" name="map-province" :value="province.code" />
                {{ provinceLabel(province.code, province.name) }}
              </label>
            </div>
          </fieldset>
          <p v-if="provinceStatus === 'loading'" class="filter-panel__note" role="status">Memuat daftar provinsi…</p>
          <p v-else-if="provinceStatus === 'error'" class="filter-panel__note filter-panel__note--error" role="alert">
            Daftar provinsi gagal dimuat.
            <button type="button" class="filter-panel__retry" @click="loadProvinces">Coba lagi</button>
          </p>
        </div>
      </div>

      <p v-if="emptyMessage" class="map__empty" role="status">{{ emptyMessage }}</p>

    </div>

    <!-- Glass chips over the bottom-left corner of the map; a tile row under it when narrow -->
    <div v-if="$slots.overlay" class="map__overlay">
      <slot name="overlay" />
    </div>
  </section>
</template>

<style scoped>
/* Map-centric panel: the map fills the card, title and tools float over it */
.map-card {
  position: relative;
  container-type: inline-size;
  overflow: hidden;
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-xl);
  background: var(--color-bg-card);
  box-shadow: var(--shadow-panel);
}

.map-card__title {
  position: absolute;
  top: 15px;
  left: var(--space-4);
  z-index: 2;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-glass-border);
  border-radius: var(--radius-full);
  background: var(--color-glass-panel);
  backdrop-filter: var(--blur-glass);
  box-shadow: var(--shadow-floating);
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  line-height: 1.43;
  color: var(--color-heading);
}

.map {
  position: relative;
  height: var(--map-height, clamp(480px, 62vh, 640px));
  overflow: hidden;
}

/* z-index 0 makes the canvas its own stacking context, so Leaflet's internal z-indexes stay below the overlays */
.map__canvas {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: var(--color-bg);
  font-family: var(--font-family);
}

.map__canvas:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}

/* Leaflet creates these elements, outside this component's scope */
.map :deep(.leaflet-tile-pane) {
  filter: var(--map-tile-filter, none);
}

/* Outline of Indonesia: a thin, soft line in the heading color (dark in the light theme, light in the dark one), so the teal pins stay the focus; gone when zoomed in close */
.map :deep(.indonesia-border) {
  stroke: var(--color-heading);
  stroke-linejoin: round;
  stroke-opacity: 0.65;
  transition: opacity 0.3s ease;
}

.map__canvas--close :deep(.indonesia-border) {
  opacity: 0;
}

.map :deep(.leaflet-control-attribution) {
  border-radius: var(--radius-md) 0 0 0;
  background: var(--color-glass-panel);
  backdrop-filter: var(--blur-glass);
  color: var(--color-text);
}

.map :deep(.leaflet-control-attribution a) {
  color: var(--color-primary);
}

/* Overlay: tiles under the map when narrow, glass chips over its corner when wide */
.map__overlay {
  --panel-bg: var(--color-bg-card);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
  padding: var(--space-3);
  border-top: 1px solid var(--color-border-card);
}

@container (min-width: 480px) {
  .map__overlay {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (min-width: 800px) {
  .map__overlay {
    --panel-bg: var(--color-glass-panel);
    --panel-border: var(--color-glass-border);
    --panel-shadow: var(--shadow-floating);
    --panel-blur: var(--blur-glass);
    position: absolute;
    bottom: var(--space-4);
    left: var(--space-4);
    z-index: 2;
    grid-template-columns: repeat(2, max-content);
    max-width: calc(100% - 96px);
    padding: 0;
    border-top: none;
  }
}

/* Toolbar: search + filter */
.map__toolbar {
  position: absolute;
  top: 15px;
  right: var(--space-4);
  z-index: 1;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: min(320px, calc(100% - 32px));
}

.search {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: var(--space-3) 14px;
  border: 1px solid var(--color-glass-border);
  border-radius: var(--radius-full);
  background: var(--color-glass-panel);
  backdrop-filter: var(--blur-glass);
  box-shadow: var(--shadow-floating);
}

.search:focus-within {
  border-color: var(--color-primary);
}

.search__input {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  font-family: var(--font-family);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  line-height: 1.33;
  color: var(--color-heading);
}

.search__input::placeholder {
  color: var(--color-text);
}

.search__panel {
  position: absolute;
  top: calc(100% + var(--space-2));
  right: 0;
  left: 0;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-bg-card);
  box-shadow: var(--shadow-tooltip);
}

.search__list {
  max-height: 240px;
  overflow-y: auto;
  list-style: none;
}

.search__item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  padding: 10px 14px;
  border: none;
  background: transparent;
  font-family: var(--font-family);
  text-align: left;
  cursor: pointer;
}

.search__item:hover,
.search__item:focus-visible {
  background: var(--color-bg);
  outline: none;
}

.search__item-name {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-heading);
}

.search__item-area {
  font-size: var(--text-2xs);
  color: var(--color-text);
}

.search__empty {
  padding: var(--space-3) 14px;
  font-size: var(--text-xs);
  color: var(--color-text);
}

.filter {
  position: relative;
  display: block;
  flex: none;
  width: 42px;
  height: 42px;
  padding: 0;
  border: none;
  border-radius: var(--radius-full);
  background: transparent;
  box-shadow: var(--shadow-floating);
  cursor: pointer;
  transition: transform 0.15s ease;
}

.filter:hover {
  transform: translateY(-1px);
}

.filter:focus-visible,
.filter-panel__retry:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.filter--active::after {
  position: absolute;
  top: -3px;
  right: -3px;
  width: 10px;
  height: 10px;
  border: 2px solid var(--color-bg-card);
  border-radius: var(--radius-full);
  background: var(--color-error);
  content: '';
}

.filter-panel {
  position: absolute;
  top: calc(100% + var(--space-2));
  right: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: min(260px, 100%);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg-card);
  box-shadow: var(--shadow-tooltip);
}

.filter-panel__label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-heading);
}

.filter-panel__group {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: none;
}

.filter-panel__group .filter-panel__label {
  margin-bottom: var(--space-2);
  padding: 0;
}

/* Fits inside the shortest map (480px) under the toolbar, so the list never spills out of the card */
.filter-panel__list {
  max-height: 260px;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: 1px solid var(--color-border-field);
  border-radius: var(--radius-md);
}

.filter-panel__option {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
  color: var(--color-heading);
  cursor: pointer;
}

.filter-panel__option:hover {
  background: var(--color-bg);
}

.filter-panel__option:has(:checked) {
  background: var(--color-primary-soft);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
}

.filter-panel__group:disabled .filter-panel__option {
  cursor: not-allowed;
  opacity: 0.6;
}

.filter-panel__radio {
  flex: none;
  margin: 0;
  accent-color: var(--color-primary);
}

.filter-panel__radio:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.filter-panel__note {
  font-size: var(--text-xs);
  color: var(--color-text);
}

.filter-panel__note--error {
  color: var(--color-error);
}

.filter-panel__retry {
  padding: 0;
  border: none;
  background: transparent;
  font-family: var(--font-family);
  font-size: inherit;
  font-weight: var(--font-semibold);
  color: var(--color-primary);
  text-decoration: underline;
  cursor: pointer;
}

.map__empty {
  position: absolute;
  bottom: var(--space-4);
  left: 50%;
  z-index: 1;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-full);
  background: var(--color-glass-panel);
  backdrop-filter: var(--blur-glass);
  box-shadow: var(--shadow-floating);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  color: var(--color-text);
  transform: translateX(-50%);
}

/* Pin: teardrop in the primary color with a white dot; lifts on hover, bigger when its popup is open */
.map :deep(.school-pin) {
  cursor: pointer;
}

.map :deep(.school-pin svg) {
  display: block;
  overflow: visible;
  transform-origin: 50% 95%;
  transition: transform 0.18s var(--ease-out);
}

.map :deep(.school-pin:hover svg) {
  transform: translateY(-2px) scale(1.08);
}

.map :deep(.school-pin.is-selected svg) {
  transform: scale(1.12);
}

.map :deep(.school-pin__shadow) {
  fill: var(--color-heading);
  opacity: 0.22;
}

.map :deep(.school-pin__body) {
  fill: var(--color-primary);
  stroke: var(--color-bg-card);
  stroke-width: 2;
  stroke-linejoin: round;
}

.map :deep(.school-pin__dot) {
  fill: var(--color-bg-card);
}

.map :deep(.school-pin__shine) {
  fill: var(--color-bg-card);
  opacity: 0.35;
}

/* Ring: only visible on the open pin, where it pulses once per second */
.map :deep(.school-pin__ring) {
  fill: none;
  opacity: 0;
  stroke: var(--color-primary);
  stroke-width: 2;
  transform-box: fill-box;
  transform-origin: center;
}

.map :deep(.school-pin.is-selected .school-pin__ring) {
  animation: pin-ring 1.4s ease-out infinite;
}

/* Opening: the pins drop in one after the other, the biggest schools first, once */
.map :deep(.school-pin.is-entering svg) {
  animation: pin-drop 0.55s var(--ease-out) calc(0.15s + var(--i, 0) * 70ms) both;
}

@keyframes pin-drop {
  from {
    opacity: 0;
    transform: translateY(-18px) scale(0.6);
  }
}

@keyframes pin-ring {
  from {
    opacity: 0.7;
    transform: scale(1);
  }

  to {
    opacity: 0;
    transform: scale(4.2);
  }
}

/* Name on hover (Leaflet tooltip), as a small token-styled chip */
.map :deep(.school-tip) {
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-full);
  background: var(--color-bg-card);
  box-shadow: var(--shadow-floating);
  font-family: var(--font-family);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-heading);
}

.map :deep(.school-tip::before) {
  border-top-color: var(--color-bg-card);
}

.map :deep(.school-pin:focus-visible) {
  outline: 2px solid var(--color-heading);
  outline-offset: 2px;
  border-radius: var(--radius-md);
}

/* Zoom and locate buttons: Leaflet's own `.leaflet-bar`, in the glass look of the other floating panels */
.map :deep(.leaflet-bar) {
  overflow: hidden;
  border: 1px solid var(--color-glass-border);
  border-radius: var(--radius-xl);
  background: var(--color-glass-panel);
  backdrop-filter: var(--blur-glass);
  box-shadow: var(--shadow-floating);
}

.map :deep(.leaflet-bar a) {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-bottom: 1px solid var(--color-border-card);
  background: transparent;
  color: var(--color-heading);
  font-size: var(--text-lg);
  line-height: 1;
}

.map :deep(.leaflet-bar a:last-child) {
  border-bottom: none;
}

.map :deep(.leaflet-bar a:hover),
.map :deep(.leaflet-bar a:focus-visible) {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.map :deep(.school-locate__btn img) {
  filter: var(--icon-filter, none);
}

/* Popup (content built in the script): Leaflet's popup, as a rounded card in the tokens */
.map :deep(.leaflet-popup-content-wrapper) {
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-xl);
  background: var(--color-bg-card);
  box-shadow: var(--shadow-tooltip);
  color: var(--color-heading);
}

.map :deep(.leaflet-popup-tip) {
  background: var(--color-bg-card);
  box-shadow: none;
}

.map :deep(.leaflet-popup-close-button) {
  top: var(--space-2);
  right: var(--space-2);
  color: var(--color-text);
}

.map :deep(.leaflet-popup-content) {
  margin: var(--space-3);
  font-family: var(--font-family);
}

.map :deep(.school-popup__head) {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-2);
  /* Room for Leaflet's close button */
  padding-right: var(--space-4);
}

.map :deep(.school-popup__thumb) {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--color-primary-soft);
}

.map :deep(.school-popup__photo) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.map :deep(.school-popup__text) {
  min-width: 0;
}

.map :deep(.school-popup__name) {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  line-height: 1.3;
  color: var(--color-heading);
}

.map :deep(.school-popup__area) {
  margin: 0;
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
}

.map :deep(.school-popup__details) {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin: 0;
  font-size: var(--text-xs);
  line-height: 1.33;
}

.map :deep(.school-popup__row) {
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
}

.map :deep(.school-popup__label) {
  margin: 0;
  color: var(--color-text);
}

.map :deep(.school-popup__value) {
  margin: 0;
  font-weight: var(--font-semibold);
  color: var(--color-heading);
  text-align: right;
}

@media (prefers-reduced-motion: reduce) {
  .map :deep(.indonesia-border) {
    transition: none;
  }

  .map :deep(.school-pin.is-entering svg),
  .map :deep(.school-pin.is-selected .school-pin__ring) {
    animation: none;
  }

  .map :deep(.school-pin svg) {
    transition: none;
  }
}

@media (max-width: 760px) {
  .map__toolbar {
    top: 68px;
    left: var(--space-4);
    width: auto;
  }
}

</style>
