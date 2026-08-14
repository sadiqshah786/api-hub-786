import { logEvent, setUserId, setUserProperties } from 'firebase/analytics'
import { analyticsPromise } from './firebase'

/** Fire-and-forget: analytics must never break a user action. */
function send(name, params) {
  analyticsPromise
    .then((a) => a && logEvent(a, name, params))
    .catch(() => {})
}

export const track = {
  pageView: (route, extra = {}) =>
    send('page_view', {
      page_title: route,
      page_location: window.location.href,
      page_path: `/${route}`,
      ...extra,
    }),

  search: (term, resultCount) =>
    send('search', { search_term: term, result_count: resultCount }),

  viewApi: (api) =>
    send('select_content', {
      content_type: 'api',
      item_id: String(api.id),
      item_name: api.name,
      item_category: api.category,
      auth_type: api.auth,
      is_community: Boolean(api.community),
    }),

  selectCategory: (category) =>
    send('select_item', { item_list_name: 'category', item_category: category }),

  openDocs: (api) =>
    send('outbound_click', { link_url: api.url, item_name: api.name, item_category: api.category }),

  saveApi: (api, saved) =>
    send(saved ? 'add_to_wishlist' : 'remove_from_wishlist', {
      item_id: String(api.id),
      item_name: api.name,
      item_category: api.category,
    }),

  copySnippet: (api, language) =>
    send('copy_snippet', { item_name: api.name, language }),

  submitStart: () => send('submission_started'),
  submitSuccess: (category, isNewCategory) =>
    send('submission_created', { item_category: category, new_category: isNewCategory }),
  submitBlocked: (reason) => send('submission_blocked', { reason }),

  review: (action, category) => send('submission_reviewed', { action, item_category: category }),

  login: (where) => send('login', { method: 'google', context: where }),

  identify: (user) => {
    analyticsPromise
      .then((a) => {
        if (!a) return
        setUserId(a, user?.uid || null)
        setUserProperties(a, { signed_in: user ? 'yes' : 'no' })
      })
      .catch(() => {})
  },
}
