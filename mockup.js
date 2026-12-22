/**
 * Runs in the look-only copy, before the shop's own code. There is no server behind that copy, so
 * this answers in its place. Nothing a visitor types leaves their browser.
 */
;(({ base, products, shop }) => {
  const json = (body, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

  const isEnglish = () => document.documentElement.lang === 'en'

  function price(lines) {
    const priced = lines.flatMap(({ productId, variantId, quantity }) => {
      const product = products.find(({ id }) => id === productId)
      const variant = product?.variants.find(({ id }) => id === variantId)
      if (!variant) return []
      return {
        productId,
        variantId,
        quantity,
        slug: product.slug,
        name: product.name,
        nameEn: product.nameEn,
        variantName: variant.name,
        variantNameEn: variant.nameEn,
        imageUrl: product.image,
        unitPriceCents: variant.priceCents,
        available: variant.stock >= quantity,
        most: Math.min(variant.stock, 10)
      }
    })
    const subtotalCents = priced.reduce((sum, l) => sum + l.unitPriceCents * l.quantity, 0)
    const free = subtotalCents === 0 || subtotalCents >= shop.freeShippingFromCents
    const shippingCents = free ? 0 : shop.shippingCents
    return {
      lines: priced,
      subtotalCents,
      shippingCents,
      totalCents: subtotalCents + shippingCents
    }
  }

  const simplify = (text) =>
    text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ')

  function search(query) {
    const words = simplify(query).split(/\s+/).filter(Boolean)
    return products
      .filter(({ name, nameEn }) =>
        words.every((word) => simplify(`${name} ${nameEn}`).includes(word))
      )
      .slice(0, 8)
      .map(({ id, slug, name, nameEn, image, prices }) => ({
        id,
        slug,
        name: isEnglish() ? nameEn : name,
        image,
        price: prices && prices[isEnglish() ? 'en' : 'el']
      }))
  }

  const realFetch = window.fetch

  const { version } = document.currentScript.dataset
  async function renew() {
    const answer = await realFetch(`${base}/version.txt?${Date.now()}`, { cache: 'no-store' })
    const newest = answer.ok ? await answer.text() : version
    if (newest === version || sessionStorage.getItem('renewed') === newest) return
    sessionStorage.setItem('renewed', newest)
    location.reload()
  }
  const renewQuietly = () => renew().catch(() => {})
  renewQuietly()
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') renewQuietly()
  })

  /** What stands between the menu and the footer of a page, kept once it was read. */
  const insides = new Map()
  function insideOf(path) {
    const page = path.replace(/\/$/, '') || '/index'
    if (page === '/dokimi' || page === '/en/dokimi') return Promise.resolve(null)
    if (!insides.has(page)) {
      const reading = realFetch(`${base}${page}.txt?v=${version}`)
        .then((answer) => (answer.ok ? answer.text() : null))
        .catch(() => null)
      insides.set(page, reading)
      reading.then((text) => text === null && insides.delete(page))
    }
    return insides.get(page)
  }
  // Starts reading when a finger goes down, which is a little before the click.
  document.addEventListener(
    'pointerdown',
    ({ target }) => {
      const link = target instanceof Element ? target.closest('a[href]') : null
      if (!link || link.origin !== location.origin) return
      if (link.pathname === base || link.pathname.startsWith(`${base}/`)) {
        insideOf(link.pathname.slice(base.length))
      }
    },
    { passive: true }
  )
  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href)
    if (url.origin !== location.origin) return realFetch(input, init)
    const headers = new Headers(init?.headers)
    const path =
      url.pathname === base || url.pathname.startsWith(`${base}/`)
        ? url.pathname.slice(base.length)
        : url.pathname

    if (path === '/api/cart') return json(price(JSON.parse(init.body)))
    if (path === '/api/checkout') {
      return json({ url: `${base}${isEnglish() ? '/en' : ''}/dokimi` })
    }
    if (path.startsWith('/api/')) return json({ error: 'mockup' }, 503)
    // The search box calls the server in the format of Next.js server actions.
    if (headers.has('next-action')) {
      const found = JSON.stringify(search(JSON.parse(init.body)[0]))
      return new Response(`0:{"a":"$@1","f":"","b":""}\n1:${found}\n`, {
        headers: { 'Content-Type': 'text/x-component' }
      })
    }
    if (headers.has('rsc')) {
      // Next.js also asks ahead for parts of pages. Those are not kept, it asks again on a click.
      const ahead =
        headers.has('next-router-prefetch') || headers.has('next-router-segment-prefetch')
      const page = ahead ? null : await insideOf(path)
      // Without a page here the link opens it the ordinary way.
      if (page === null) return new Response(null, { status: 404 })
      return new Response(page, { headers: { 'Content-Type': 'text/x-component' } })
    }
    return realFetch(input, init)
  }
})({"base":"/by-kostis-mockup","shop":{"shippingCents":350,"freeShippingFromCents":5000},"products":[{"id":"afisa-agora","slug":"afisa-agora","name":"Αφίσα «Η αγορά»","nameEn":"“The market” poster","image":"/by-kostis-mockup/pics/1.webp","variants":[{"id":"v0","name":"A4","nameEn":"","priceCents":1200,"stock":10},{"id":"v1","name":"A3","nameEn":"","priceCents":1800,"stock":10}],"prices":{"el":"από 12,00 €","en":"from €12.00"}},{"id":"afisa-motiva","slug":"afisa-motiva","name":"Αφίσα «Μοτίβα»","nameEn":"“Patterns” poster","image":"/by-kostis-mockup/pics/2.webp","variants":[{"id":"v0","name":"A4","nameEn":"","priceCents":1200,"stock":10},{"id":"v1","name":"A3","nameEn":"","priceCents":1800,"stock":10}],"prices":{"el":"από 12,00 €","en":"from €12.00"}},{"id":"afisa-kafes","slug":"afisa-kafes","name":"Αφίσα «Ο καφές»","nameEn":"“Coffee” poster","image":"/by-kostis-mockup/pics/3.webp","variants":[{"id":"v0","name":"A4","nameEn":"","priceCents":1200,"stock":10},{"id":"v1","name":"A3","nameEn":"","priceCents":1800,"stock":10}],"prices":{"el":"από 12,00 €","en":"from €12.00"}},{"id":"afisa-spiti","slug":"afisa-spiti","name":"Αφίσα «Το λευκό σπίτι»","nameEn":"“The white house” poster","image":"/by-kostis-mockup/pics/4.webp","variants":[{"id":"v0","name":"A4","nameEn":"","priceCents":1200,"stock":10},{"id":"v1","name":"A3","nameEn":"","priceCents":1800,"stock":10}],"prices":{"el":"από 12,00 €","en":"from €12.00"}},{"id":"afisa-chartis","slug":"afisa-chartis","name":"Αφίσα «Χάρτης του Ομάν»","nameEn":"“Map of Oman” poster","image":"/by-kostis-mockup/pics/5.webp","variants":[{"id":"v0","name":"A4","nameEn":"","priceCents":1200,"stock":10},{"id":"v1","name":"A3","nameEn":"","priceCents":1800,"stock":10}],"prices":{"el":"από 12,00 €","en":"from €12.00"}},{"id":"gampros","slug":"gampros","name":"Γαμπρός με τουρμπάνι","nameEn":"Groom in a turban","image":"/by-kostis-mockup/pics/7.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":5500,"stock":1}],"prices":{"el":"55,00 €","en":"€55.00"}},{"id":"dentraki-veraman","slug":"dentraki-veraman","name":"Δεντράκι βεραμάν","nameEn":"Little mint tree","image":"/by-kostis-mockup/pics/9.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":2200,"stock":1}],"prices":{"el":"22,00 €","en":"€22.00"}},{"id":"dentraki-ble","slug":"dentraki-ble","name":"Δεντράκι μπλε","nameEn":"Little blue tree","image":"/by-kostis-mockup/pics/11.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":2200,"stock":1}],"prices":{"el":"22,00 €","en":"€22.00"}},{"id":"dentraki-roz","slug":"dentraki-roz","name":"Δεντράκι ροζ","nameEn":"Little pink tree","image":"/by-kostis-mockup/pics/13.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":2200,"stock":1}],"prices":{"el":"22,00 €","en":"€22.00"}},{"id":"kathigitis","slug":"kathigitis","name":"Καθηγητής με γυαλιά","nameEn":"Professor with glasses","image":"/by-kostis-mockup/pics/15.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":4800,"stock":1}],"prices":{"el":"48,00 €","en":"€48.00"}},{"id":"koukouvagia-voules","slug":"koukouvagia-voules","name":"Κουκουβάγια με βούλες","nameEn":"Spotted owl","image":"/by-kostis-mockup/pics/17.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":2800,"stock":1}],"prices":{"el":"28,00 €","en":"€28.00"}},{"id":"koukouvagia-naftaki","slug":"koukouvagia-naftaki","name":"Κουκουβάγια ναυτάκι","nameEn":"Sailor owl","image":"/by-kostis-mockup/pics/19.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":2800,"stock":1}],"prices":{"el":"28,00 €","en":"€28.00"}},{"id":"koukouvagia-nystagmeni","slug":"koukouvagia-nystagmeni","name":"Κουκουβάγια νυσταγμένη","nameEn":"Sleepy owl","image":"/by-kostis-mockup/pics/21.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":2800,"stock":0}],"prices":null},{"id":"koukouvagia-tirkouaz","slug":"koukouvagia-tirkouaz","name":"Κουκουβάγια τιρκουάζ","nameEn":"Turquoise owl","image":"/by-kostis-mockup/pics/23.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":2800,"stock":1}],"prices":{"el":"28,00 €","en":"€28.00"}},{"id":"moustaki","slug":"moustaki","name":"Κύριος με μουστάκι","nameEn":"Gentleman with a moustache","image":"/by-kostis-mockup/pics/25.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":4800,"stock":1}],"prices":{"el":"48,00 €","en":"€48.00"}},{"id":"toukan-ble","slug":"toukan-ble","name":"Μπλε τουκάν","nameEn":"Blue toucan","image":"/by-kostis-mockup/pics/27.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":6000,"stock":1}],"prices":{"el":"60,00 €","en":"€60.00"}},{"id":"nyfi","slug":"nyfi","name":"Νύφη με σάρι","nameEn":"Bride in a sari","image":"/by-kostis-mockup/pics/29.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":5500,"stock":1}],"prices":{"el":"55,00 €","en":"€55.00"}},{"id":"xotiko-moustaki","slug":"xotiko-moustaki","name":"Ξωτικό με μουστάκι","nameEn":"Elf with a moustache","image":"/by-kostis-mockup/pics/31.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":3500,"stock":1}],"prices":{"el":"35,00 €","en":"€35.00"}},{"id":"xotiko-rige","slug":"xotiko-rige","name":"Ξωτικό με ριγέ σκούφο","nameEn":"Elf in a striped hat","image":"/by-kostis-mockup/pics/33.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":3500,"stock":1}],"prices":{"el":"35,00 €","en":"€35.00"}},{"id":"psari","slug":"psari","name":"Πολύχρωμο ψάρι","nameEn":"Colourful fish","image":"/by-kostis-mockup/pics/35.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":3500,"stock":1}],"prices":{"el":"35,00 €","en":"€35.00"}},{"id":"spitakia","slug":"spitakia","name":"Σπιτάκια, μια όμορφη νύχτα","nameEn":"Little houses, one lovely night","image":"/by-kostis-mockup/pics/37.webp","variants":[{"id":"v0","name":"","nameEn":"","priceCents":12000,"stock":1}],"prices":{"el":"120,00 €","en":"€120.00"}}]})
