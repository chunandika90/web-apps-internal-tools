window.HUB_SEED = (function () {
  const DAY = 86400000;
  const HOUR = 3600000;

  const modules = [
    ['m-hooks', 'Hooks', 'Opening lines and first frames that make people stop scrolling.'],
    ['m-captions', 'Caption structure', 'How a caption is built, line by line, from hook to ask.'],
    ['m-video', 'Short-video patterns', 'Beats, length, cuts and endings for short vertical video.'],
    ['m-timing', 'Posting times', 'When and how often to post, and how to test it.'],
    ['m-risk', 'Risk and limits', 'What the team never posts, and the rules that keep accounts safe.'],
    ['m-design', 'Design references', 'Layouts, type, color and thumbnails for posts and stories.'],
    ['m-trends', 'Trends', 'How to judge, adapt or skip a trending format.'],
    ['m-scripts', 'Scripts', 'Templates and checklists for spoken video scripts.'],
    ['m-analytics', 'Analytics', 'Which numbers to read, and what to change when a post is weak.'],
    ['m-community', 'Community replies', 'Comments, direct messages and turning questions into posts.']
  ];

  const rows = [
    ['h1', 'm-hooks', 'guide', 'Open with the result first', 'Show the finished outcome in the first second, then explain how you got there. Viewers stay for the steps when they already know the payoff.'],
    ['h2', 'm-hooks', 'guide', 'Question hooks that work', 'Ask a question the viewer already has, in under eight words. Avoid questions that can be answered with a plain yes or no.'],
    ['h3', 'm-hooks', 'reference', 'Hook list: 20 first lines from our best posts', 'A shared list of first lines, grouped by format. Each line has the view-through rate it reached on our test account.'],
    ['h4', 'm-hooks', 'guide', 'Pattern interrupt in the first frame', 'Start on movement, a sound or an unexpected object. A still talking head in frame one loses viewers before the second second.'],
    ['h5', 'm-hooks', 'reference', 'Text-on-screen hook examples', 'Screenshots of on-screen hook text with font size and placement notes. Use them when the video has no voiceover.'],
    ['h6', 'm-hooks', 'guide', 'Hooks to avoid', 'Skip "wait for it", "you will not believe this" and countdowns with no reason. They read as bait and lower saves.'],
    ['h7', 'm-hooks', 'reference', 'Before-and-after hook set', 'Ten before-and-after openers with the cut point marked. The cut lands on the beat in each one.'],
    ['h8', 'm-hooks', 'guide', 'Match the hook to the caption', 'The first caption line should continue the hook. Repeating the same sentence wastes the preview space.'],

    ['c1', 'm-captions', 'guide', 'Caption structure: hook, value, ask', 'Line one hooks, the middle gives one useful point, the last line asks for one action. Keep the ask specific, for example "Save this for your next shoot".'],
    ['c2', 'm-captions', 'guide', 'The first 125 characters', 'Only the first lines show before the "more" link. Put the reason to keep reading there.'],
    ['c3', 'm-captions', 'reference', 'Caption templates for product posts', 'Five fill-in templates for product posts: problem, feature, proof, offer and question.'],
    ['c4', 'm-captions', 'guide', 'Line breaks and spacing', 'Break after every one or two sentences. Long blocks get skipped on a phone screen.'],
    ['c5', 'm-captions', 'reference', 'Carousel caption examples', 'Captions that point to a slide number, for example "Slide 4 is the one to save".'],
    ['c6', 'm-captions', 'guide', 'Hashtag rules', 'Use three to five specific hashtags. Broad tags with millions of posts bring almost no reach to small accounts.'],
    ['c7', 'm-captions', 'reference', 'Closing lines that get comments', 'A list of closing questions that invite short answers, each with the comment count it got.'],
    ['c8', 'm-captions', 'guide', 'Tone guide for captions', 'Write like one person talking to one friend. No all-caps sentences and at most one exclamation mark.'],

    ['v1', 'm-video', 'guide', 'Three-beat short video', 'Setup, turn and payoff, each under five seconds. Cut anything that does not move one of the three beats.'],
    ['v2', 'm-video', 'guide', 'Video length by goal', 'Use 7 to 15 seconds for reach and 30 to 45 seconds for tutorials and saves. Go longer only when the story holds.'],
    ['v3', 'm-video', 'reference', 'Jump-cut pacing reference', 'A reference edit with a cut every 1.5 seconds. Notes show where B-roll covers each cut.'],
    ['v4', 'm-video', 'guide', 'Loop endings', 'End on a frame that leads back into the first frame. Loops raise average watch time.'],
    ['v5', 'm-video', 'reference', 'Talking-head framing examples', 'Eye-level framing with the face in the upper third. Includes three lighting setups that use one lamp.'],
    ['v6', 'm-video', 'guide', 'Captions on video', 'Burn in captions for every spoken line. Most people start watching with the sound off.'],
    ['v7', 'm-video', 'reference', 'In-camera transition list', 'Twelve simple transitions done while filming: hand swipe, object pass and spin. No editing plugin needed.'],
    ['v8', 'm-video', 'guide', 'B-roll checklist', 'Film hands, product close-ups, the place and one wide shot. Two minutes of B-roll covers most edits.'],
    ['v9', 'm-video', 'reference', 'How we pick a trending sound', 'The sound is under two weeks old, fits the mood and is allowed for business accounts.'],

    ['t1', 'm-timing', 'guide', 'Posting time baseline', 'Start with weekdays 11:00 to 13:00 and 19:00 to 21:00 local time. Adjust after four weeks of your own data.'],
    ['t2', 'm-timing', 'guide', 'Reading the best-time chart', 'Find when followers are online, then post one hour earlier. Posts need time to collect early engagement.'],
    ['t3', 'm-timing', 'reference', 'Weekly posting calendar template', 'A seven-day grid with slots for reels, carousels and stories, plus a column for the hook of each post.'],
    ['t4', 'm-timing', 'guide', 'Posting frequency by account size', 'New accounts post four to five times a week. Pick a pace you can hold for three months.'],
    ['t5', 'm-timing', 'reference', 'Weekend test results', 'A four-week test of Saturday morning posts against Thursday evening. Thursday won on reach, Saturday on saves.'],
    ['t6', 'm-timing', 'guide', 'Story timing', 'Post stories through the day, three to seven frames at a time. The first frame should make sense on its own.'],
    ['t7', 'm-timing', 'guide', 'Holiday and event planning', 'Plan event posts two weeks ahead and post the day before the event. Feeds are crowded on the day itself.'],

    ['r1', 'm-risk', 'guide', 'What we never post', 'No medical claims, no before-and-after body photos and no unconfirmed prices. When in doubt, ask the core team.'],
    ['r2', 'm-risk', 'guide', 'Music and copyright', 'Business accounts only use the platform commercial sound library. Do not upload songs from other sources.'],
    ['r3', 'm-risk', 'guide', 'Using other creators\' content', 'Ask for written permission before reposting. Credit the creator in the first line of the caption.'],
    ['r4', 'm-risk', 'reference', 'Platform rules summary', 'A one-page summary of the content rules that most often get posts removed.'],
    ['r5', 'm-risk', 'guide', 'Giveaway rules', 'State the start and end date, who can enter and how the winner is picked. Never ask people to tag many friends.'],
    ['r6', 'm-risk', 'guide', 'Claims and proof', 'Every number in a post needs a source we can show. Write "many customers" when we do not have the figure.'],
    ['r7', 'm-risk', 'reference', 'Removed post log', 'Posts that were taken down, the reason given and what we changed afterwards.'],
    ['r8', 'm-risk', 'guide', 'Account safety limits', 'No bulk follow or unfollow and no automation tools on client accounts. Both lead to action blocks.'],

    ['d1', 'm-design', 'guide', 'Grid and safe zones', 'Keep text inside the center 4:5 area. App buttons cover the bottom and right edges of a reel.'],
    ['d2', 'm-design', 'reference', 'Carousel cover layouts', 'Eight cover layouts with one large headline and one image. The headline stays under six words.'],
    ['d3', 'm-design', 'guide', 'Font pairs for posts', 'One bold sans for headlines and one plain sans for body text. Two fonts per design at most.'],
    ['d4', 'm-design', 'reference', 'Color palettes by mood', 'Palettes for calm, energetic and premium posts, each with five hex codes.'],
    ['d5', 'm-design', 'guide', 'Thumbnail rules', 'A face or the product, three to four words of text and high contrast. Check it at phone size before posting.'],
    ['d6', 'm-design', 'reference', 'Infographic examples', 'Simple charts and step diagrams that were saved often. Each one uses a single accent color.'],
    ['d7', 'm-design', 'guide', 'Photo editing basics', 'Fix white balance first, then exposure, then crop. Keep skin tones natural.'],
    ['d8', 'm-design', 'reference', 'Story template set', 'Templates for polls, questions and countdowns in the team colors.'],

    ['n1', 'm-trends', 'guide', 'How to judge a trend', 'Check its age, the fit with the account and whether the format can carry our message. Skip trends older than three weeks.'],
    ['n2', 'm-trends', 'reference', 'Weekly trend digest', 'A short list every Monday of formats and sounds that are gaining use, each with a written example.'],
    ['n3', 'm-trends', 'guide', 'Adapting a trend', 'Keep the format and change the topic to ours. Copying a trend word for word looks lazy.'],
    ['n4', 'm-trends', 'reference', 'Format: day in the life', '8 to 12 clips with one line of text each, ending on a result.'],
    ['n5', 'm-trends', 'reference', 'Format: myth and fact', 'Split-screen myth and fact posts. One myth per video works best.'],
    ['n6', 'm-trends', 'guide', 'Trend timing window', 'Most formats peak within ten days. Keep a template ready so a post can go out in one day.'],
    ['n7', 'm-trends', 'reference', 'Format: point-of-view skit', 'POV skits with on-screen text that sets the scene. Keep it to one joke.'],
    ['n8', 'm-trends', 'guide', 'When to skip a trend', 'Skip it when it needs a sound we cannot license, mocks a group or clashes with the account voice.'],

    ['s1', 'm-scripts', 'guide', 'Script template: 30-second tutorial', 'Hook, problem, three steps, result and ask. Write one sentence per step.'],
    ['s2', 'm-scripts', 'guide', 'Writing for the ear', 'Use short words and sentences you can say in one breath. Read every script out loud before filming.'],
    ['s3', 'm-scripts', 'reference', 'Script bank: product demos', 'Product demo scripts under 80 words each, with shot notes.'],
    ['s4', 'm-scripts', 'reference', 'Short interview question list', 'Questions for short customer interviews that get specific answers.'],
    ['s5', 'm-scripts', 'guide', 'Storytelling in 45 seconds', 'Start in the middle of the moment, give one detail and end with what changed.'],
    ['s6', 'm-scripts', 'guide', 'Script review checklist', 'Check the hook, one message, a clear ask and no claims we cannot prove.'],
    ['s7', 'm-scripts', 'reference', 'Voiceover pacing notes', 'Aim for 150 words per minute. Put the pause just before the key line.'],
    ['s8', 'm-scripts', 'reference', 'Video reply scripts', 'Scripts for answering a comment with a video. Show the comment on screen first.'],

    ['a1', 'm-analytics', 'guide', 'Metrics that matter', 'Track saves, shares and average watch time. Likes alone say little about reach.'],
    ['a2', 'm-analytics', 'guide', 'Monthly report template', 'Top three posts, the weakest post, what we learned and what we change next month.'],
    ['a3', 'm-analytics', 'reference', 'Watch-time benchmarks', 'Average watch time by format over the last quarter, for comparison with new posts.'],
    ['a4', 'm-analytics', 'guide', 'Running a simple A/B test', 'Change one thing and post both versions a week apart at the same time. Compare saves.'],
    ['a5', 'm-analytics', 'reference', 'Retention curve examples', 'Retention graphs with the drop points marked and explained.'],
    ['a6', 'm-analytics', 'guide', 'Reach and impressions', 'Reach counts people and impressions count views. A large gap means people watched more than once.'],
    ['a7', 'm-analytics', 'reference', 'Report sheet column guide', 'What each column in the team report sheet means and where the number comes from.'],
    ['a8', 'm-analytics', 'guide', 'When a post underperforms', 'Check the hook first, then the posting time, then the topic. Change one thing on the next post.'],

    ['u1', 'm-community', 'guide', 'Reply within the first hour', 'Answer comments in the first hour after posting. Early replies keep the thread active.'],
    ['u2', 'm-community', 'guide', 'Reply templates', 'Short replies for common questions about price, shipping and ordering. Edit each one so it sounds personal.'],
    ['u3', 'm-community', 'reference', 'Handling negative comments', 'Examples of calm replies to complaints. Move the details to direct messages.'],
    ['u4', 'm-community', 'guide', 'When to hide or delete', 'Hide spam and personal attacks. Leave honest criticism up and reply to it.'],
    ['u5', 'm-community', 'reference', 'Pinned comment ideas', 'Pinned comments that add a tip or answer the most asked question.'],
    ['u6', 'm-community', 'guide', 'Direct message etiquette', 'Reply within one working day. Greet the person and answer their question before sending a price list.'],
    ['u7', 'm-community', 'reference', 'Story question bank', 'Questions to ask followers in stories that get replies.'],
    ['u8', 'm-community', 'guide', 'Turning comments into content', 'Collect good questions each week and answer the best one in a video.']
  ];

  const related = [
    ['h8', 'c1'], ['h1', 'v1'], ['h4', 'v1'], ['c6', 'r4'], ['v6', 'd1'], ['v9', 'r2'], ['v9', 'n6'],
    ['t2', 'a1'], ['t4', 'a2'], ['d5', 'h5'], ['n3', 's5'], ['s1', 'v2'], ['s2', 's7'], ['a4', 't5'],
    ['a8', 'h6'], ['u8', 's8'], ['r6', 's6'], ['r3', 'n8'], ['d2', 'c5'], ['u2', 'c8'], ['n1', 'n8'], ['a5', 'v4']
  ];

  const guideAuthors = ['Core B', 'Owner'];
  const refAuthors = ['Member A', 'Member C', 'Core B'];

  function build(now) {
    const items = rows.map(function (r, i) {
      return {
        id: r[0],
        module: r[1],
        type: r[2],
        title: r[3],
        body: r[4],
        link: r[2] === 'reference' ? 'https://example.com/ref/' + r[0] : '',
        author: r[2] === 'guide' ? guideAuthors[i % 2] : refAuthors[i % 3],
        createdAt: now - (3 + (i * 7) % 58) * DAY - (i % 9) * HOUR,
        status: 'published',
        related: related.filter(function (p) { return p[0] === r[0]; }).map(function (p) { return p[1]; })
      };
    });

    const submissions = [
      { id: 'sub1', title: 'Hook idea: start with the mistake', module: 'm-hooks', link: '', note: 'Open on the wrong way to do it, then show the fix. Worked well on two of my test posts.', author: 'Member C', createdAt: now - 5 * HOUR, status: 'pending', reason: '', itemId: '' },
      { id: 'sub2', title: 'One-line story caption pattern', module: 'm-captions', link: 'https://example.com/ref/one-line-story', note: 'A caption that is one short story sentence, then the ask.', author: 'Member A', createdAt: now - 20 * HOUR, status: 'pending', reason: '', itemId: '' },
      { id: 'sub3', title: 'Split-screen tutorial layout', module: 'm-video', link: 'https://example.com/ref/split-screen', note: 'Hands on the left, result on the right. Good for recipes and crafts.', author: 'Member C', createdAt: now - 1.5 * DAY, status: 'pending', reason: '', itemId: '' },
      { id: 'sub4', title: 'Giveaway with tag-ten-friends rule', module: 'm-risk', link: '', note: 'Entrants tag ten friends to join.', author: 'Member C', createdAt: now - 6 * DAY, status: 'rejected', reason: 'Tag-many-friends rules break our giveaway guide. See "Giveaway rules".', itemId: '', reviewedBy: 'Core B' }
    ];

    const orders = [
      { id: 'ord1', title: 'Three carousel captions for a spring sale', detail: 'Product: linen shirts. Tone: relaxed. Needs a clear ask on the last slide.', module: 'm-captions', author: 'Member A', createdAt: now - 2 * DAY, status: 'In progress', source: 'form', updatedAt: now - 1 * DAY },
      { id: 'ord2', title: 'Script for a 30-second product demo', detail: 'Desk lamp with three light modes. Show each mode once.', module: 'm-scripts', author: 'Member C', createdAt: now - 1 * DAY, status: 'New', source: 'form', updatedAt: now - 1 * DAY },
      { id: 'ord3', title: 'Thumbnail set for a tutorial series', detail: 'Five thumbnails, same layout, numbered 1 to 5.', module: 'm-design', author: 'Member A', createdAt: now - 9 * DAY, status: 'Done', source: 'assistant', updatedAt: now - 4 * DAY },
      { id: 'ord4', title: 'Story poll ideas for next week', detail: 'Seven polls, one per day, about morning routines.', module: 'm-community', author: 'Member C', createdAt: now - 3 * HOUR, status: 'New', source: 'assistant', updatedAt: now - 3 * HOUR }
    ];

    const feedback = [
      { id: 'fb1', itemId: 'c1', author: 'Member C', text: 'Used this for three posts. The specific ask doubled saves on one of them.', createdAt: now - 3 * DAY },
      { id: 'fb2', itemId: 'v2', author: 'Member A', text: 'Could we add a line about length for carousels too?', createdAt: now - 2 * DAY },
      { id: 'fb3', itemId: 'h6', author: 'Member A', text: 'Clear list. I stopped using countdowns after reading it.', createdAt: now - 7 * HOUR }
    ];

    const activity = [
      { id: 'ac1', text: 'Order created: Story poll ideas for next week', who: 'Member C', at: now - 3 * HOUR },
      { id: 'ac2', text: 'Reference sent for review: Hook idea: start with the mistake', who: 'Member C', at: now - 5 * HOUR },
      { id: 'ac3', text: 'Feedback on: Hooks to avoid', who: 'Member A', at: now - 7 * HOUR },
      { id: 'ac4', text: 'Reference sent for review: One-line story caption pattern', who: 'Member A', at: now - 20 * HOUR },
      { id: 'ac5', text: 'Order moved to In progress: Three carousel captions for a spring sale', who: 'Core B', at: now - 1 * DAY },
      { id: 'ac6', text: 'Reference sent for review: Split-screen tutorial layout', who: 'Member C', at: now - 1.5 * DAY }
    ];

    return {
      v: 1,
      role: 'member',
      modules: modules.map(function (m) { return { id: m[0], name: m[1], description: m[2] }; }),
      items: items,
      submissions: submissions,
      orders: orders,
      feedback: feedback,
      activity: activity,
      chat: {}
    };
  }

  return { build: build };
})();
