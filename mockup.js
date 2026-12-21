/**
 * Runs in the look-only copy, before the shop's own code. There is no server behind that copy, so
 * this answers in its place. Nothing a visitor types leaves their browser.
 */
;(({ base, products, shop }) => {
  const json = (body, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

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
        variantName: variant.name,
        imageUrl: product.image,
        unitPriceCents: variant.priceCents,
        available: variant.stock >= quantity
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
      .filter(({ name }) => words.every((word) => simplify(name).includes(word)))
      .slice(0, 8)
      .map(({ id, slug, name }) => ({ id, slug, name }))
  }

  const realFetch = window.fetch
  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href)
    if (url.origin !== location.origin) return realFetch(input, init)
    const headers = new Headers(init?.headers)
    const path = url.pathname.startsWith(`${base}/`)
      ? url.pathname.slice(base.length)
      : url.pathname

    if (path === '/api/cart') return json(price(JSON.parse(init.body)))
    if (path === '/api/checkout') return json({ url: `${base}/dokimi` })
    if (path.startsWith('/api/')) return json({ error: 'mockup' }, 503)
    // The search box calls the server in the format of Next.js server actions.
    if (headers.has('next-action')) {
      const found = JSON.stringify(search(JSON.parse(init.body)[0]))
      return new Response(`0:{"a":"$@1","f":"","b":""}\n1:${found}\n`, {
        headers: { 'Content-Type': 'text/x-component' }
      })
    }
    // Without this answer a link opens its page the ordinary way.
    if (headers.has('rsc')) return new Response(null, { status: 404 })
    return realFetch(input, init)
  }
})({"base":"/by-kostis-mockup","shop":{"shippingCents":350,"freeShippingFromCents":5000},"products":[{"id":"afisa-agora","slug":"afisa-agora","name":"Αφίσα «Η αγορά»","image":"/by-kostis-mockup/pics/1.webp","variants":[{"id":"v0","name":"A4","priceCents":1200,"stock":10},{"id":"v1","name":"A3","priceCents":1800,"stock":10}]},{"id":"afisa-motiva","slug":"afisa-motiva","name":"Αφίσα «Μοτίβα»","image":"/by-kostis-mockup/pics/3.webp","variants":[{"id":"v0","name":"A4","priceCents":1200,"stock":10},{"id":"v1","name":"A3","priceCents":1800,"stock":10}]},{"id":"afisa-kafes","slug":"afisa-kafes","name":"Αφίσα «Ο καφές»","image":"/by-kostis-mockup/pics/5.webp","variants":[{"id":"v0","name":"A4","priceCents":1200,"stock":10},{"id":"v1","name":"A3","priceCents":1800,"stock":10}]},{"id":"afisa-spiti","slug":"afisa-spiti","name":"Αφίσα «Το λευκό σπίτι»","image":"/by-kostis-mockup/pics/7.webp","variants":[{"id":"v0","name":"A4","priceCents":1200,"stock":10},{"id":"v1","name":"A3","priceCents":1800,"stock":10}]},{"id":"afisa-chartis","slug":"afisa-chartis","name":"Αφίσα «Χάρτης του Ομάν»","image":"/by-kostis-mockup/pics/9.webp","variants":[{"id":"v0","name":"A4","priceCents":1200,"stock":10},{"id":"v1","name":"A3","priceCents":1800,"stock":10}]},{"id":"gampros","slug":"gampros","name":"Γαμπρός με τουρμπάνι","image":"/by-kostis-mockup/pics/11.webp","variants":[{"id":"v0","name":"","priceCents":5500,"stock":1}]},{"id":"dentraki-veraman","slug":"dentraki-veraman","name":"Δεντράκι βεραμάν","image":"/by-kostis-mockup/pics/14.webp","variants":[{"id":"v0","name":"","priceCents":2200,"stock":2}]},{"id":"dentraki-ble","slug":"dentraki-ble","name":"Δεντράκι μπλε","image":"/by-kostis-mockup/pics/17.webp","variants":[{"id":"v0","name":"","priceCents":2200,"stock":4}]},{"id":"dentraki-roz","slug":"dentraki-roz","name":"Δεντράκι ροζ","image":"/by-kostis-mockup/pics/20.webp","variants":[{"id":"v0","name":"","priceCents":2200,"stock":4}]},{"id":"zografos","slug":"zografos","name":"Ζωγράφος με κόκκινα γένια","image":"/by-kostis-mockup/pics/23.webp","variants":[{"id":"v0","name":"","priceCents":4800,"stock":2}]},{"id":"kaktos","slug":"kaktos","name":"Κάκτος με λουλούδια","image":"/by-kostis-mockup/pics/26.webp","variants":[{"id":"v0","name":"","priceCents":7500,"stock":1}]},{"id":"kathigitis","slug":"kathigitis","name":"Καθηγητής με γυαλιά","image":"/by-kostis-mockup/pics/29.webp","variants":[{"id":"v0","name":"","priceCents":4800,"stock":1}]},{"id":"kopela","slug":"kopela","name":"Κοπέλα με παραδοσιακή φορεσιά","image":"/by-kostis-mockup/pics/32.webp","variants":[{"id":"v0","name":"","priceCents":6500,"stock":1}]},{"id":"koukouvagia-voules","slug":"koukouvagia-voules","name":"Κουκουβάγια με βούλες","image":"/by-kostis-mockup/pics/35.webp","variants":[{"id":"v0","name":"","priceCents":2800,"stock":4}]},{"id":"koukouvagia-naftaki","slug":"koukouvagia-naftaki","name":"Κουκουβάγια ναυτάκι","image":"/by-kostis-mockup/pics/38.webp","variants":[{"id":"v0","name":"","priceCents":2800,"stock":2}]},{"id":"koukouvagia-nystagmeni","slug":"koukouvagia-nystagmeni","name":"Κουκουβάγια νυσταγμένη","image":"/by-kostis-mockup/pics/41.webp","variants":[{"id":"v0","name":"","priceCents":2800,"stock":1}]},{"id":"koukouvagia-nychterini","slug":"koukouvagia-nychterini","name":"Κουκουβάγια νυχτερινή","image":"/by-kostis-mockup/pics/44.webp","variants":[{"id":"v0","name":"","priceCents":2800,"stock":0}]},{"id":"koukouvagia-tirkouaz","slug":"koukouvagia-tirkouaz","name":"Κουκουβάγια τιρκουάζ","image":"/by-kostis-mockup/pics/47.webp","variants":[{"id":"v0","name":"","priceCents":2800,"stock":3}]},{"id":"toukan-kokkino","slug":"toukan-kokkino","name":"Κόκκινο τουκάν","image":"/by-kostis-mockup/pics/50.webp","variants":[{"id":"v0","name":"","priceCents":3800,"stock":1}]},{"id":"moustaki","slug":"moustaki","name":"Κύριος με μουστάκι","image":"/by-kostis-mockup/pics/53.webp","variants":[{"id":"v0","name":"","priceCents":4800,"stock":1}]},{"id":"toukan-ble","slug":"toukan-ble","name":"Μπλε τουκάν","image":"/by-kostis-mockup/pics/56.webp","variants":[{"id":"v0","name":"","priceCents":6000,"stock":1}]},{"id":"nyfi","slug":"nyfi","name":"Νύφη με σάρι","image":"/by-kostis-mockup/pics/59.webp","variants":[{"id":"v0","name":"","priceCents":5500,"stock":1}]},{"id":"xotiko-moustaki","slug":"xotiko-moustaki","name":"Ξωτικό με μουστάκι","image":"/by-kostis-mockup/pics/62.webp","variants":[{"id":"v0","name":"","priceCents":3500,"stock":1}]},{"id":"xotiko-rige","slug":"xotiko-rige","name":"Ξωτικό με ριγέ σκούφο","image":"/by-kostis-mockup/pics/65.webp","variants":[{"id":"v0","name":"","priceCents":3500,"stock":1}]},{"id":"psari","slug":"psari","name":"Πολύχρωμο ψάρι","image":"/by-kostis-mockup/pics/68.webp","variants":[{"id":"v0","name":"","priceCents":3500,"stock":1}]},{"id":"spitakia","slug":"spitakia","name":"Σπιτάκια, μια όμορφη νύχτα","image":"/by-kostis-mockup/pics/71.webp","variants":[{"id":"v0","name":"","priceCents":12000,"stock":1}]}]})
