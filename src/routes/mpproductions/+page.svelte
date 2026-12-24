<script>
  import Head from '#lib/components/Head.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import ContactForm from './ContactForm.svelte';
  import Newsletter from './Newsletter.svelte';
  import css from './styles.css?inline';

  let open = $state(false);          // the menu, on a phone
</script>

<Head
  title="MP Productions"
  description="MP Productions — sound that moves. Music production, mixing, and releases."
  fonts="Anton|Inter:wght@400;500;600"
  og={{"title":"MP Productions","description":"MP Productions — sound that moves. Music production, mixing, and releases.","url":"https://jorgellaneza.es/mpproductions/","image":"https://jorgellaneza.es/mpproductions/assets/home.jpg"}}
  twitter={{"card":"summary_large_image"}}
/>
<Styles {css} />

<header class="nav">
  <div class="wrap">
    <a href="#" class="logo">MP<span>.</span>PRODUCTIONS</a>
    <nav>
      <ul class={{ open }}>
        <li><a href="#work">Work</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#contact">Contact</a></li>
        <li><a href="/" title="Back to jorgellaneza.es">&larr; jorgellaneza.es</a></li>
      </ul>
    </nav>
    <button class="nav-toggle" aria-label="Menu" aria-expanded={open} onclick={() => { open = !open; }}>&#9776;</button>
  </div>
</header>

<section class="hero">
  <span class="eyebrow">Music &amp; Audio Production</span>
  <h1>MP Productions</h1>
  <p class="tagline">Sound that moves. We write, produce, and mix records built to last.</p>
  <div class="cta-row">
    <a href="#work" class="btn btn-primary">Listen to our work</a>
    <a href="#contact" class="btn btn-ghost">Get in touch</a>
  </div>
</section>

<section class="hype" id="hype">
  <div class="wrap">
    <span class="hype-badge">Coming Soon</span>
    <h2>Something big is on the way.</h2>
    <p>We're deep in the studio on our biggest release yet. Leave your email and you'll hear about it the day it drops.</p>
    <Newsletter />
  </div>
</section>

<section id="work">
  <div class="wrap">
    <div class="section-head">
      <span class="eyebrow">Selected Work</span>
      <h2>Portfolio</h2>
    </div>
    <div class="grid">
      <div class="card">
        <div class="card-art" style="background-image: url('assets/la-compiladita.jpg');"></div>
        <div class="card-body">
          <h3>La Compiladita</h3>
          <p>Original production &amp; mix</p>
        </div>
      </div>
      <div class="card">
        <div class="card-art" style="background-image: url('assets/subeme-el-voltaje.jpg');"></div>
        <div class="card-body">
          <h3>Súbeme el Voltaje</h3>
          <p>Original production &amp; mix</p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="about" id="about">
  <div class="wrap">
    <div class="about-art"><span>MP</span></div>
    <div class="about-text">
      <span class="eyebrow">About</span>
      <h2>We make records that stick.</h2>
      <p>MP Productions is an independent music production outfit focused on songwriting, production, and mix work for artists who want their sound to feel finished, not just recorded.</p>
      <p>Every project gets the same approach: strong arrangement first, then a mix that translates everywhere — club, car, headphones.</p>
      <div class="stat-row">
        <div class="stat"><b>50+</b><span>Tracks produced</span></div>
        <div class="stat"><b>12</b><span>Artists worked with</span></div>
        <div class="stat"><b>5</b><span>Years in the studio</span></div>
      </div>
    </div>
  </div>
</section>

<section class="contact" id="contact">
  <div class="wrap">
    <div class="section-head">
      <span class="eyebrow">Let's work together</span>
      <h2>Contact</h2>
    </div>
    <ContactForm />
    <div class="socials">
      <a href="#">Instagram</a>
      <a href="#">YouTube</a>
      <a href="#">Spotify</a>
    </div>
  </div>
</section>

<footer>
  &copy; 2026 MP Productions. All rights reserved. &middot; <a href="/">&larr; Back to jorgellaneza.es</a>
</footer>
