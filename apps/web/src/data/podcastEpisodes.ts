/**
 * Follow and Subscribe — the 3000 Studios Podcast: episode catalog.
 *
 * This is the ONE place podcast episodes live for the site. To add a new
 * episode, append one entry to PODCAST_EPISODES with:
 *   - n:           the episode number (next in sequence)
 *   - title:       the episode title exactly as published
 *   - description: what the episode is about — drawn from the episode's own
 *                  production script (set, featured song, surprise caller)
 *   - youtubeId:   the YouTube video id (the part after "watch?v=")
 *   - spotifyUrl:  the full Spotify episode URL — OPTIONAL; omit the field
 *                  until the episode is live on Spotify and the card simply
 *                  won't render a Spotify button.
 * The /podcast page renders the whole list from this file automatically.
 */

export interface PodcastEpisode {
  n: number;
  title: string;
  description: string;
  /** Empty when the episode has no verified YouTube upload; cards then link Spotify only. */
  youtubeId: string;
  spotifyUrl?: string;
}

export const podcastWatchUrl = (ep: PodcastEpisode) =>
  `https://www.youtube.com/watch?v=${ep.youtubeId}`;

export const PODCAST_SHOW = {
  name: 'Follow and Subscribe',
  tagline: 'The 3000 Studios Podcast',
  youtubeChannel: 'https://www.youtube.com/@3000Studio',
  spotifyShow: 'https://open.spotify.com/show/033SHVotmOb7vSOUOOcmFI',
  substack: 'https://3000studios.substack.com',
} as const;

export const PODCAST_EPISODES: PodcastEpisode[] = [
  {
    n: 1,
    title: 'Mentally Happy',
    description:
      'The premiere of Follow and Subscribe, the 3000 Studios podcast — hosts Follow and Subscribe open the studio for the first time.',
    youtubeId: '-I51Ka96Ux8',
    spotifyUrl: 'https://open.spotify.com/episode/4GMDLUrLV3TvfRn5qiNUJ7',
  },
  {
    n: 2,
    title: 'The Summit at Midnight',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, your favorite alien, broadcasting from the top floor of the empire. Featuring the song “Got A Lot Going On” and a surprise call from Duchess Wanda from Tallahassee.',
    youtubeId: 'AlGkXttvotQ',
    spotifyUrl: 'https://open.spotify.com/episode/1vQmBEQxVaBBI1Z4xw4DsH',
  },
  {
    n: 3,
    title: 'The Library That Never Sleeps',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, and today we broadcast from my favorite room in the empire: the library. Featuring the song “After Hours Heaven” and a surprise call from Professor Noodle from Chicago.',
    youtubeId: 'ABrX5h0ggOY',
    spotifyUrl: 'https://open.spotify.com/episode/0B0FQNeXKp7M8BaAPHkXx9',
  },
  {
    n: 4,
    title: 'Radar Is Dead',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, coming to you from the hangar studio, where the sky is close enough to high-five. Featuring the song “Electric Skies” and a surprise call from Captain Biscuit from Denver.',
    youtubeId: 'PqSK90GiHYQ',
    spotifyUrl: 'https://open.spotify.com/episode/1mPO9b8FFNquvV3UjnjDuH',
  },
  {
    n: 5,
    title: 'The Big Kindness',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, and today the studio smells like cinnamon and good decisions. Featuring the song “I\'m Feelin\' It” and a surprise call from Grandma Pearl from Savannah.',
    youtubeId: 'Rw3RH7K1RxQ',
    spotifyUrl: 'https://open.spotify.com/episode/4LgIKXtFdaXdWXULOJqfHC',
  },
  {
    n: 6,
    title: 'Seven Listeners',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, and I would like to begin with a formal announcement: we have listeners. Featuring the song “Midnight Haunt” and a surprise call from Tommy Two-Tones from Nashville.',
    youtubeId: 'NKjfY5CdgTc',
    spotifyUrl: 'https://open.spotify.com/episode/2VmhrbuFe0fxmZiMBosyEV',
  },
  {
    n: 7,
    title: 'The Night Shift',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, reporting for duty on the most noble shift of all: the night shift. Featuring the song “Room Goes Cold” and a surprise call from Nurse Nightingale from Phoenix.',
    youtubeId: 'UTe6lfDHIIY',
    spotifyUrl: 'https://open.spotify.com/episode/7yozWRXxsstbxE938rHIQD',
  },
  {
    n: 8,
    title: 'One Free Finding',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, broadcasting on the spookiest night of the year — and I am wearing my formal cape. Featuring the song “Why Do I” and a surprise call from Count Snacc-ula from Transylvania, Ohio.',
    youtubeId: 'ZZ5E3PzSxeQ',
    spotifyUrl: 'https://open.spotify.com/episode/3iaIfv6TYphozJ59oQW8kM',
  },
  {
    n: 9,
    title: 'Nobody Sits',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, and I am legally required to say it: we got an extra hour today, and I have already spent mine twice. Featuring the song “Go Get the Shovel” and a surprise call from Pastor Pancake from Memphis.',
    youtubeId: 'nyaEn-7O9j0',
    spotifyUrl: 'https://open.spotify.com/episode/0dNtsdBoGJgHnGCTwD1nOP',
  },
  {
    n: 10,
    title: 'The Laws of the House',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, and tonight this court — I mean this studio — is in session. Featuring the song “If You Don\'t Play” and a surprise call from Judge Rudy from Austin.',
    youtubeId: 'wCtiz3IXbN4',
    spotifyUrl: 'https://open.spotify.com/episode/67iWRWirxz2AxYZPwvp6ac',
  },
  {
    n: 11,
    title: 'Empire Before Breakfast',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, and today is a double feature: the biggest civic day of the year, and the grand finale of our catch-up season. Featuring the song “Legit Funky” and a surprise call from First-Time Fran from Erie.',
    youtubeId: 'hFKgXCLsXWM',
    spotifyUrl: 'https://open.spotify.com/episode/3pdPtu6GzSQAsg0X53evD1',
  },
  {
    n: 12,
    title: 'The Morning After the Map Changed',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, your favorite alien, broadcasting live from the morning loft of the empire. Featuring the song “Got A Lot Going On” and a surprise call from Sergeant Sunshine from Biloxi.',
    youtubeId: 'Qtq7TdHWoV4',
    spotifyUrl: 'https://open.spotify.com/episode/3G78iWzyvzP9woH9DYNdJH',
  },
  {
    n: 13,
    title: 'Markets Throw a Parade',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, your favorite alien, broadcasting from the rooftop studio where the sunset does our lighting for free. Featuring the song “After Hours Heaven” and a surprise call from Madame Zaza from Las Vegas.',
    youtubeId: 'S0MCYcYPHu8',
    spotifyUrl: 'https://open.spotify.com/episode/4cR9Ibs2CF2Xyy93AZU2sP',
  },
  {
    n: 14,
    title: 'AI Goes to the Ballot Box',
    description:
      'Broadcasting from the night library studio, where the books are awake so we don\'t have to be quiet. Featuring the song “Electric Skies” and a surprise call from Uncle Pickles from Kalamazoo.',
    youtubeId: '_DaWxBrjXJM',
    spotifyUrl: 'https://open.spotify.com/episode/1maxjZQjGlJ3UzrBBVwjCx',
  },
  {
    n: 15,
    title: 'The Market Held Its Breath',
    description:
      'Broadcasting from the lake sunrise studio, where the water is calm, the coffee is not, and neither am I. Featuring the song “I\'m Feelin\' It” and a surprise call from Coach Biscotti from Buffalo.',
    youtubeId: '4fCy2WB4fT0',
    spotifyUrl: 'https://open.spotify.com/episode/21pTgDP1HEcXu5rmtyUc6X',
  },
  {
    n: 16,
    title: 'The Robots Are Hiring Robots',
    description:
      'Broadcasting from the greenhouse studio, where the plants are thriving, the light is perfect, and I have been photosynthesizing compliments all afternoon. Featuring the song “Midnight Haunt” and a surprise call from Princess Pickle from Portland.',
    youtubeId: 'YMNuY5FAr1g',
    spotifyUrl: 'https://open.spotify.com/episode/4iwOorlft2dPJm692U352z',
  },
  {
    n: 17,
    title: 'Vice City Countdown',
    description:
      'Broadcasting from the deco theater studio, where the marquee is lit, the microphones are vintage, and I am dressed like I own the balcony. I do not. Featuring the song “Room Goes Cold” and a surprise call from Detective Donut from Detroit.',
    youtubeId: 'gUI6--JqCmw',
    spotifyUrl: 'https://open.spotify.com/episode/26UC2PEmRxWwQimyDo71l1',
  },
  {
    n: 18,
    title: 'The Lunch Rush Special',
    description:
      'Broadcasting from the diner studio, where the coffee is bottomless, the counter seats are spinning, and I have already been offered two specials and a side of hash browns. Featuring the song “Go Get the Shovel” and a surprise call from Captain Waffles from Wichita.',
    youtubeId: '-KnvUTwlBgk',
    spotifyUrl: 'https://open.spotify.com/episode/2cLH5Xvamh0aARHgUbwGSp',
  },
  {
    n: 19,
    title: 'Saturday Gets Loud',
    description:
      'Broadcasting from the farmers market loft studio, where the brick is exposed, the coffee is enormous, and Saturday gets loud. Featuring the song “Why Do I” and a surprise call from Baron von Brunch from Baltimore.',
    youtubeId: 'LUCBRBkkfKI',
    spotifyUrl: 'https://open.spotify.com/episode/6tnwY5sBeEOVBrEp0rxv0l',
  },
  {
    n: 20,
    title: 'High Noon at the Empire',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, broadcasting from the sky lounge studio, forty floors above the city. Featuring the song “Legit Funky” and a surprise call from Miss Maple from Minneapolis.',
    youtubeId: 'JzWDJOcH7Co',
    spotifyUrl: 'https://open.spotify.com/episode/3UMRoYjrC6tLMLxX53HHOy',
  },
  {
    n: 21,
    title: 'Golden Hour, Full Power',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, broadcasting as the golden hour lights the studio. Featuring the song “Electric Skies” and a surprise call from Captain Comet from Cape Canaveral.',
    youtubeId: 'rSqpQbKyouQ',
    spotifyUrl: 'https://open.spotify.com/episode/63fgeWd7CCuzWNJg07faW7',
  },
  {
    n: 22,
    title: 'The Night Owl Network',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, keeping the late crowd company on the night owl network. Featuring the song “If You Don\'t Play” and a surprise call from DJ Moonpie from Mobile.',
    youtubeId: '66W3ahchN9E',
    spotifyUrl: 'https://open.spotify.com/episode/7snLsclly3CDil2AP9XADv',
  },
  {
    n: 23,
    title: 'Sunday Starts Bright',
    description:
      'Welcome back to Follow and Subscribe, the 3000 Studios podcast! I\'m Follow, and Sunday starts bright. Featuring the song “Got Alot Going On” and a surprise call from Sister Sunrise from Savannah.',
    youtubeId: 'ZBnIDHQNQrk',
    spotifyUrl: 'https://open.spotify.com/episode/2Ktb8cb9nL35P1kpxpgm9M',
  },
  {
    n: 24,
    title: 'Noon in the Observatory',
    description:
      'Broadcasting from the observatory studio at high noon, where the telescopes are pointed at everything except the obvious. Featuring the song “Midnight Haunt” and a surprise call from Penny Telescope from Tucson.',
    youtubeId: 'pl89_hp5LB4',
    spotifyUrl: 'https://open.spotify.com/episode/3r1ZYFclXzcPmveLlpLGGC',
  },
  {
    n: 25,
    title: 'The Golden Depot',
    description:
      'Broadcasting from the golden depot studio, where every arrival is on time and every departure is dramatic. Featuring the song “Room Goes Cold” and a surprise call from Conductor Coco from Chattanooga.',
    youtubeId: 'ed6aix_3jCg',
    spotifyUrl: 'https://open.spotify.com/episode/0XDkwiq9P4k0IMbfVP27Mz',
  },
  {
    n: 26,
    title: 'Stars After Dark',
    description:
      'Broadcasting after dark, under a sky full of stars. Featuring the song “After Hours Heaven” and a surprise call from Moondust Molly from Marfa.',
    youtubeId: 'Por8oQ_Xbd0',
    spotifyUrl: 'https://open.spotify.com/episode/3oBgz0xIIjeCVxG50YhDnZ',
  },
  {
    n: 27,
    title: 'Monday in the Conservatory',
    description:
      'Episode 27 of Follow and Subscribe, the 3000 Studios Podcast: Monday in the Conservatory.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/4TssBTzlG7i6mufMrjTjsC',
  },
  {
    n: 28,
    title: 'Skyline at Noon',
    description:
      'Episode 28 of Follow and Subscribe, the 3000 Studios Podcast: Skyline at Noon.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/5FuFy0NmBeCUKlf0PSCyC3',
  },
  {
    n: 29,
    title: 'Golden Hour in the Vineyard',
    description:
      'Episode 29 of Follow and Subscribe, the 3000 Studios Podcast: Golden Hour in the Vineyard.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/0MU9K5p19NYGBmXaKBb9Pf',
  },
  {
    n: 30,
    title: 'Midnight in the Bookstore',
    description:
      'Episode 30 of Follow and Subscribe, the 3000 Studios Podcast: Midnight in the Bookstore.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/5aKffoEGkZJCgTxsJ9cYBt',
  },
  {
    n: 47,
    title: 'Sunday at the Windmill Meadow',
    description:
      'Episode 47 of Follow and Subscribe, the 3000 Studios Podcast: Sunday at the Windmill Meadow.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/5b3CfILGMnUKyc5wg7cq9Y',
  },
  {
    n: 48,
    title: 'Noon in the Glasshouse',
    description:
      'Episode 48 of Follow and Subscribe, the 3000 Studios Podcast: Noon in the Glasshouse.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/0FCHfuFpCDgaxk576BG6Ez',
  },
  {
    n: 49,
    title: 'Golden Hour at the Drive-In',
    description:
      'Episode 49 of Follow and Subscribe, the 3000 Studios Podcast: Golden Hour at the Drive-In.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/3uN2F3Hf0gh2rMu4CuVT72',
  },
  {
    n: 50,
    title: 'Night at the Ice Lounge',
    description:
      'Episode 50 of Follow and Subscribe, the 3000 Studios Podcast: Night at the Ice Lounge.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/6Li9Y21rbW7vEQmDRdORiE',
  },
  {
    n: 51,
    title: 'Monday at the Lighthouse',
    description:
      'Episode 51 of Follow and Subscribe, the 3000 Studios Podcast: Monday at the Lighthouse.',
    youtubeId: 'A3Pu-uzPNOU',
    spotifyUrl: 'https://open.spotify.com/episode/2EDydBGu7ZvKPWq71LeIez',
  },
  {
    n: 52,
    title: 'Noon at the Train Station',
    description:
      'Episode 52 of Follow and Subscribe, the 3000 Studios Podcast: Noon at the Train Station.',
    youtubeId: 'Kl6x-ZfqWkE',
    spotifyUrl: 'https://open.spotify.com/episode/2xGUBr3nvBMDokjZXhyAdL',
  },
  {
    n: 53,
    title: 'Golden Hour at the Vineyard',
    description:
      'Episode 53 of Follow and Subscribe, the 3000 Studios Podcast: Golden Hour at the Vineyard.',
    youtubeId: 'AQDVy7LD7yY',
    spotifyUrl: 'https://open.spotify.com/episode/0EQLQ5GkQxF4I0ZPAfuN34',
  },
  {
    n: 54,
    title: 'Night at the Firehouse Loft',
    description:
      'Episode 54 of Follow and Subscribe, the 3000 Studios Podcast: Night at the Firehouse Loft.',
    youtubeId: 'SHaWTFp3AcI',
    spotifyUrl: 'https://open.spotify.com/episode/0gV9mHvYyoia9qd6RtA34U',
  },
  {
    n: 55,
    title: 'Tuesday at the Harbor',
    description:
      'Episode 55 of Follow and Subscribe, the 3000 Studios Podcast: Tuesday at the Harbor.',
    youtubeId: 'sDAmwdxXTOA',
    spotifyUrl: 'https://open.spotify.com/episode/0svY1XgprqAiBV7K81pvLX',
  },
  {
    n: 56,
    title: 'Noon in the Clock Tower',
    description:
      'Episode 56 of Follow and Subscribe, the 3000 Studios Podcast: Noon in the Clock Tower.',
    youtubeId: 'ha5S4Q3TXFk',
    spotifyUrl: 'https://open.spotify.com/episode/15QrXP9dReaFd0kWOPhsI7',
  },
  {
    n: 57,
    title: 'Golden Hour in the Orangery',
    description:
      'Episode 57 of Follow and Subscribe, the 3000 Studios Podcast: Golden Hour in the Orangery.',
    youtubeId: 'Sc7njQl3Rdc',
    spotifyUrl: 'https://open.spotify.com/episode/2ajxpBjnxh73kbDNuURTQQ',
  },
  {
    n: 58,
    title: 'Night at the Radio Studio',
    description:
      'Episode 58 of Follow and Subscribe, the 3000 Studios Podcast: Night at the Radio Studio.',
    youtubeId: 'St73ZEPYU0k',
    spotifyUrl: 'https://open.spotify.com/episode/18aYaFRSBD7fIDFKjInPsr',
  },
  {
    n: 79,
    title: 'Friday at the Treehouse',
    description:
      'Episode 79 of Follow and Subscribe, the 3000 Studios Podcast: Friday at the Treehouse.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/3lQa9ei3XJwlbut4pMnriH',
  },
  {
    n: 80,
    title: 'Sunday at the Starlight Diner',
    description:
      'Episode 80 of Follow and Subscribe, the 3000 Studios Podcast: Sunday at the Starlight Diner.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/3hb3Q7oUSwMYAze6OXmU1Q',
  },
  {
    n: 81,
    title: 'Sunday on the Sky Deck',
    description:
      'Episode 81 of Follow and Subscribe, the 3000 Studios Podcast: Sunday on the Sky Deck.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/7I9gItL8nGVLMMkVj649ZR',
  },
  {
    n: 82,
    title: 'Sunday at the Winter Market',
    description:
      'Episode 82 of Follow and Subscribe, the 3000 Studios Podcast: Sunday at the Winter Market.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/18jlGXDOqR6pdRhTSUH5vV',
  },
  {
    n: 83,
    title: 'Sunday in the Cloud Café',
    description:
      'Episode 83 of Follow and Subscribe, the 3000 Studios Podcast: Sunday in the Cloud Café.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/7f04YhvQAU5QG6I0TOsv3S',
  },
  {
    n: 84,
    title: 'Tuesday at the Sunrise Observatory',
    description:
      'Episode 84 of Follow and Subscribe, the 3000 Studios Podcast: Tuesday at the Sunrise Observatory.',
    youtubeId: '',
    spotifyUrl: 'https://open.spotify.com/episode/1Y8swKYkd64Ms0481zDy6k',
  },
];
