#!/usr/bin/env node
// Xiaomi Product Scraper
// Scrapes product data from mi.com sitemap and category pages
// Usage: node scripts/scrape-products.js

import https from 'https'
import http from 'http'
import fs from 'fs'

function fetch(url) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith('https') ? https : http
    const req = mod.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 10000 }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return fetch(res.headers.location).then(resolve, reject)
      }
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => resolve(data))
    })
    req.on('error', reject)
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')) })
  })
}

async function scrapeSitemap() {
  console.log('Fetching mi.com sitemap...')
  const xml = await fetch('https://www.mi.com/sitemap.xml')
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  console.log(`Found ${urls.length} URLs in sitemap`)

  const productSlugs = []
  for (const url of urls) {
    const path = url.replace(/https?:\/\/www\.mi\.com/, '')
    if (path.match(/^\/[a-z0-9-]+$/) && !path.match(/^\/(a|p|event|culture|about|service|contact|privacy|terms|download|community|login|register|cart|order)/)) {
      productSlugs.push(path.slice(1))
    }
  }
  console.log(`Found ${productSlugs.length} potential product slugs`)
  return productSlugs
}

async function scrapeProductPage(slug) {
  try {
    const html = await fetch(`https://www.mi.com/${slug}`)
    const titleMatch = html.match(/<title>([^<]+)<\/title>/)
    const title = titleMatch ? titleMatch[1].replace(/-小米商城.*$/, '').trim() : slug
    return { slug, name: title, source: `https://www.mi.com/${slug}` }
  } catch {
    return null
  }
}

async function main() {
  const slugs = await scrapeSitemap()

  console.log('\nScraping product pages...')
  const products = []
  const batchSize = 5

  for (let i = 0; i < slugs.length; i += batchSize) {
    const batch = slugs.slice(i, i + batchSize)
    const results = await Promise.all(batch.map(scrapeProductPage))
    for (const r of results) {
      if (r && r.name && r.name !== '小米商城') {
        products.push(r)
        console.log(`  ${r.slug}: ${r.name}`)
      }
    }
    await new Promise(r => setTimeout(r, 500))
  }

  console.log(`\nTotal products found: ${products.length}`)

  // Write CSV with sources
  const csvHeader = 'id,name,source_url\n'
  const csvRows = products.map(p => `${p.slug},"${p.name}",${p.source}`).join('\n')
  fs.writeFileSync('data/scraped-products.csv', csvHeader + csvRows)
  console.log('CSV saved to data/scraped-products.csv')

  // Write JSON
  fs.writeFileSync('data/scraped-products.json', JSON.stringify(products, null, 2))
  console.log('JSON saved to data/scraped-products.json')
}

main().catch(console.error)
