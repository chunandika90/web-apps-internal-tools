'use strict';

const SEED_CATEGORIES = [
  { id: 'cat-content', name: 'Content Strategy', slug: 'content-strategy', description: 'Planning, formats and writing for social media.' },
  { id: 'cat-ads', name: 'Paid Ads', slug: 'paid-ads', description: 'Budgets, targeting and reading ad reports.' },
  { id: 'cat-cases', name: 'Case Studies', slug: 'case-studies', description: 'Sample projects and the decisions behind them.' }
];

const SEED_COMPANY = {
  name: 'Marketing Agency',
  tagline: 'Content and digital ads for growing businesses',
  about: 'We help small and growing businesses plan content, produce short video and run digital ads they can measure.\n\nA small team handles each client from the first plan to the monthly report, so you always talk to the people doing the work.',
  services: [
    { title: 'Content strategy', description: 'Audience research, content pillars and a monthly calendar.' },
    { title: 'Short video production', description: 'Scripts, filming and editing for vertical video.' },
    { title: 'Paid ads', description: 'Campaign setup, weekly tuning and a plain-language report.' },
    { title: 'Social media management', description: 'Posting, replying to comments and a monthly review.' }
  ],
  email: 'hello@example.com',
  whatsapp: '+00 000 0000 0000',
  address: 'Jakarta, Indonesia',
  website: 'https://www.example.com'
};

const SEED_ARTICLES = [
  {
    title: 'How to plan a month of content in one afternoon',
    slug: 'plan-a-month-of-content-in-one-afternoon',
    excerpt: 'Map themes, formats and posting days in four steps so the team still has ideas in week three.',
    cover: { img: 'calendar', alt: 'Wall calendar with several days marked in orange' },
    body: `<p>Most content calendars fail in the third week. The ideas from the first planning session run out, and posting turns into a daily scramble. One focused afternoon fixes most of that.</p>
<h2>Start with one goal for the month</h2>
<p>Pick one result: more chat enquiries, more store visits or more followers from your area. Every post in the plan should support it.</p>
<h2>Choose three content pillars</h2>
<p>Pillars are the topics you return to every week. A bakery might use behind the scenes, new products and customer stories. Three is enough to stay varied without losing focus.</p>
<h3>Match each pillar to a format</h3>
<p>Short video for behind the scenes, photo sets for products, and quotes or screenshots for customer stories. Fixed formats make production faster.</p>
<h2>Fill the calendar, then cut a fifth</h2>
<p>Write a one-line idea for every posting day. Then remove the weakest <strong>20 percent</strong>. A smaller plan the team can finish beats a full one it abandons.</p>`,
    gallery: [
      { img: 'laptop', alt: 'Laptop showing a content planning board' },
      { img: 'chat', alt: 'Chat bubbles from a team planning session' }
    ],
    categoryId: 'cat-content',
    tags: ['planning', 'calendar', 'social media'],
    author: 'Lena Marsh',
    publishedAt: '2026-11-28',
    seo: { title: '', description: '' }
  },
  {
    title: 'Short video for food businesses: five formats people watch to the end',
    slug: 'short-video-formats-for-food-businesses',
    excerpt: 'From the cooking process to customer reactions, these formats keep viewers watching past the first three seconds.',
    cover: { img: 'video', alt: 'Phone screen showing a vertical video with a play button' },
    body: `<p>Food is easy to film and hard to make memorable. These five formats work well for cafes, caterers and home kitchens because they show something viewers cannot see from the street.</p>
<h2>1. The full process in 20 seconds</h2>
<p>Raw ingredients to finished plate, cut fast. Show the finished dish for one second at the start so viewers know where it is going.</p>
<h2>2. The order run</h2>
<p>Follow one order from the kitchen ticket to the customer's table. It shows speed and care in one clip.</p>
<h2>3. First bite reactions</h2>
<p>Ask regulars before you film. Honest reactions work better than scripted ones.</p>
<h2>4. One menu item explained</h2>
<p>One dish, three facts: what is in it, how it is made, who it is for.</p>
<h2>5. Behind the counter</h2>
<p>Prep at 6 a.m., cleaning after close, the team meal. Routine footage builds trust over time.</p>`,
    gallery: [
      { img: 'coffee', alt: 'Coffee cup next to a phone showing a video post' },
      { img: 'camera', alt: 'Phone on a stand filming a product on a table' }
    ],
    categoryId: 'cat-content',
    tags: ['short video', 'food', 'formats'],
    author: 'Lena Marsh',
    publishedAt: '2026-11-25',
    seo: { title: '', description: '' }
  },
  {
    title: 'Reading an ad report: the numbers that matter',
    slug: 'reading-an-ad-report',
    excerpt: 'CPM, CTR and cost per lead: what each one tells you and when to act on it.',
    cover: { img: 'chart', alt: 'Bar chart with a rising trend line on a whiteboard' },
    body: `<p>Ad dashboards show dozens of columns. For a small business running its first campaigns, three numbers answer most questions.</p>
<h2>CPM: what attention costs</h2>
<p>Cost per thousand impressions tells you how expensive your audience is to reach. A rising CPM usually points to a narrow audience or a busy season.</p>
<h2>CTR: whether the ad earns a click</h2>
<p>Click-through rate shows if the image and first line make people act. If CTR drops week after week, the audience has seen the ad too often. Refresh the creative.</p>
<h2>Cost per lead: the number to report</h2>
<p>This is what one enquiry, sign-up or chat costs. Set a target before the campaign starts and judge every week against it.</p>
<h3>When to change something</h3>
<p>Wait for at least a week of data before judging an ad. Changing ads daily resets what the platform has learned.</p>`,
    gallery: [
      { img: 'laptop', alt: 'Laptop with an ad dashboard open' },
      { img: 'target', alt: 'Target board with an arrow near the center' }
    ],
    categoryId: 'cat-ads',
    tags: ['ads', 'reporting', 'metrics'],
    author: 'Jonas Reyes',
    publishedAt: '2026-11-22',
    seo: { title: 'Ad report basics: CPM, CTR and cost per lead', description: 'Three numbers that answer most questions about a small ad campaign, and when each one means you should change something.' }
  },
  {
    title: 'Case study: a neighborhood coffee shop that posts every day',
    slug: 'case-study-neighborhood-coffee-shop',
    excerpt: 'A three-month sample plan for a small coffee shop: formats, schedule and how results were measured.',
    cover: { img: 'coffee', alt: 'Coffee cup on a saucer next to a phone showing a post' },
    body: `<p>This is a sample case written for the demo. The coffee shop had a loyal morning crowd and almost no presence online. The goal was more pre-orders through chat.</p>
<h2>Start from the goal</h2>
<p>Every post ended with one action: order ahead by chat. Posts without a clear next step were dropped from the plan.</p>
<h2>A schedule the team could keep</h2>
<p>Three short videos and four photo posts a week, filmed in one session on Monday afternoons when the shop is quiet. The barista on shift approved each post before it went out.</p>
<h2>Measure and repeat</h2>
<p>At the end of each month the team listed the five best and five worst posts by chat orders. Formats that led to orders stayed. The rest were replaced.</p>`,
    gallery: [
      { img: 'video', alt: 'Vertical video of a drink being prepared' },
      { img: 'chat', alt: 'Chat thread with a pre-order message' }
    ],
    categoryId: 'cat-cases',
    tags: ['case study', 'coffee', 'local business'],
    author: 'Lena Marsh',
    publishedAt: '2026-11-19',
    seo: { title: '', description: '' }
  },
  {
    title: 'Product photos with a phone: the settings people skip',
    slug: 'product-photos-with-a-phone',
    excerpt: 'Light, background and camera angle: simple changes that make product photos look tidy without a studio.',
    cover: { img: 'camera', alt: 'Phone on a small stand photographing a box under a lamp' },
    body: `<p>A recent phone is enough for product photos on social media and marketplaces. The setup around it makes the difference.</p>
<h2>Use one soft light source</h2>
<p>Shoot next to a window on a cloudy day, or hang a thin sheet over the window. Turn off ceiling lights so colors stay true.</p>
<h2>Keep the background plain</h2>
<p>A sheet of white card bent into a curve hides the edge between table and wall. Your product becomes the only thing to look at.</p>
<h2>Lock focus and exposure</h2>
<p>Tap and hold on the product until the camera locks. Lower the exposure slightly so white areas keep their detail.</p>
<h3>Shoot the same three angles</h3>
<p>Front, 45 degrees and a close detail. The same angles for every product make a catalog look consistent.</p>`,
    gallery: [
      { img: 'box', alt: 'Cardboard parcel ready to be photographed' },
      { img: 'laptop', alt: 'Laptop showing a grid of product photos' }
    ],
    categoryId: 'cat-content',
    tags: ['photography', 'products', 'marketplace'],
    author: 'Jonas Reyes',
    publishedAt: '2026-11-16',
    seo: { title: '', description: '' }
  },
  {
    title: 'When to hire an agency and when your team is enough',
    slug: 'when-to-hire-an-agency',
    excerpt: 'Points to check before you decide, and the costs that are easy to miss.',
    cover: { img: 'chat', alt: 'Two chat bubbles, one showing three dots' },
    body: `<p>Hiring an agency is not always the right move. Some businesses get better results by training one person in-house. These checks help you decide.</p>
<h2>Count the hours content takes today</h2>
<p>Track one month. If the owner spends more than a day a week on posts and ads, that time has a cost too.</p>
<h2>List the skills that are missing</h2>
<p>Writing captions is quick to learn. Running ads with a sensible budget and reading the reports takes longer. Agencies are most useful for the second kind of work.</p>
<h2>Add up the hidden costs</h2>
<p>In-house work needs tools, a phone or camera, and someone to cover holidays. Agency work needs a person on your side who approves posts quickly. Slow approvals are the most common reason agency work stalls.</p>`,
    gallery: [
      { img: 'calendar', alt: 'Calendar used to track hours spent on content' },
      { img: 'chart', alt: 'Chart comparing monthly costs' }
    ],
    categoryId: 'cat-cases',
    tags: ['agency', 'team', 'planning'],
    author: 'Lena Marsh',
    publishedAt: '2026-11-13',
    seo: { title: '', description: '' }
  },
  {
    title: 'Setting a first ad budget for a small shop',
    slug: 'first-ad-budget-for-a-small-shop',
    excerpt: 'How to pick a daily budget, how long to test, and what to do with the results.',
    cover: { img: 'target', alt: 'Target board with an arrow in the center ring' },
    body: `<p>A first campaign is a test. The aim is to learn which audience and message bring enquiries, at a cost you can afford to repeat.</p>
<h2>Start from what a customer is worth</h2>
<p>Work out the profit from an average first order. Your target cost per lead should sit well below it, since not every lead buys.</p>
<h2>Pick a daily budget you can hold for two weeks</h2>
<p>Platforms need time to find the right people. A small budget kept steady for 14 days teaches you more than a large one stopped after three.</p>
<h2>Test one thing at a time</h2>
<p>Run two versions that differ in one element: the image, the first line or the offer. Keep the winner and test the next element.</p>`,
    gallery: [
      { img: 'chart', alt: 'Chart of daily ad spend over two weeks' },
      { img: 'megaphone', alt: 'Megaphone next to two speech bubbles' }
    ],
    categoryId: 'cat-ads',
    tags: ['ads', 'budget', 'testing'],
    author: 'Jonas Reyes',
    publishedAt: '2026-11-10',
    seo: { title: '', description: '' }
  },
  {
    title: 'Writing captions that get replies',
    slug: 'captions-that-get-replies',
    excerpt: 'Short caption structures that get people to reply.',
    cover: { img: 'megaphone', alt: 'Orange megaphone with two speech bubbles' },
    body: `<p>Likes show that people saw a post. Replies show that they cared enough to type. The caption decides which one you get.</p>
<h2>Open with the point</h2>
<p>The first line shows before the cut-off. Put the useful part there and skip the greeting.</p>
<h2>Ask one easy question</h2>
<p>Give people a choice they can answer in one word, such as <em>left or right</em>. Open-ended prompts get fewer replies.</p>
<h2>Reply within the first hour</h2>
<p>Early replies from the account keep the conversation going and show others that questions get answered.</p>`,
    gallery: [
      { img: 'chat', alt: 'Chat bubbles showing replies to a post' },
      { img: 'video', alt: 'Phone playing a short video post' }
    ],
    categoryId: 'cat-content',
    tags: ['captions', 'engagement', 'social media'],
    author: 'Lena Marsh',
    publishedAt: '2026-11-07',
    seo: { title: '', description: '' }
  },
  {
    title: 'Retargeting basics for online stores',
    slug: 'retargeting-basics-for-online-stores',
    excerpt: 'Show ads to people who visited your store but did not buy, without following them around for weeks.',
    cover: { img: 'box', alt: 'Cardboard parcel with tape and a shipping label' },
    body: `<p>Retargeting reaches people who already know your store. It is usually the cheapest audience you can buy.</p>
<h2>Set a short window</h2>
<p>Seven to fourteen days after a visit is enough for most products.</p>
<h2>Change the message</h2>
<p>Show the product they viewed first, then a reason to come back, such as delivery times or reviews.</p>`,
    gallery: [],
    categoryId: 'cat-ads',
    tags: ['ads', 'retargeting', 'online store'],
    author: 'Jonas Reyes',
    publishedAt: '2026-11-30',
    seo: { title: '', description: '' },
    draft: true
  }
];

function buildSeed() {
  const articles = SEED_ARTICLES.map((item, index) => {
    const { draft, ...fields } = item;
    const data = { ...fields, slugLocked: true };
    const at = `${data.publishedAt}T09:00:00.000Z`;
    return {
      id: `a${index + 1}`,
      data,
      live: draft ? null : clone(data),
      liveAt: draft ? null : at,
      createdAt: at,
      updatedAt: at,
      versions: [{ at, kind: draft ? 'draft' : 'published', data: clone(data) }]
    };
  });
  return {
    version: SCHEMA_VERSION,
    company: clone(SEED_COMPANY),
    categories: clone(SEED_CATEGORIES),
    articles,
    activity: []
  };
}
