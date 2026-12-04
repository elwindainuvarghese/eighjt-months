export type ParagraphKind =
  | 'lead-bold'
  | 'normal'
  | 'cutout-bold'
  | 'short-echo'
  | 'quote-block'
  | 'sign-off-kiss'
  | 'sign-off-bold'
  | 'sign-off-multiline';

export interface LetterParagraph {
  text: string;
  kind?: ParagraphKind;
  inlineBoldPhrase?: string;
}

export interface LetterChapter {
  id: string;
  tabLabel: string;
  sectionHeading?: string;
  mood: 'hearth' | 'care' | 'college' | 'strength' | 'dreams' | 'closing';
  kraftBadge?: string;
  stickerLeft?: 'bears' | 'sakura' | 'red-string' | 'aurora' | 'evileye' | 'penguins' | 'ducks' | 'kiss' | 'bunny';
  stickerRight?: 'bears' | 'sakura' | 'red-string' | 'aurora' | 'evileye' | 'penguins' | 'ducks' | 'kiss' | 'bunny';
  cutoutQuote?: string;
  polaroidNote?: {
    title: string;
    caption: string;
    dateTag: string;
  };
  paragraphs: LetterParagraph[];
}

export interface PoemStanza {
  lines: string[];
  bold?: boolean;
  highlightEndHeart?: boolean;
  spacing?: 'normal' | 'closing';
}

export const LETTER_TITLE = 'TO MY DEAREST CIANNA,';
export const LETTER_SUBTITLE = 'MY BABY, MY WIFE, MY ANGEL, MY HOME. ❤️';

export const LETTER_CHAPTERS: LetterChapter[] = [
  {
    id: 'sec-opening',
    tabLabel: 'My Home',
    mood: 'hearth',
    kraftBadge: 'Happiness',
    cutoutQuote: '“You are my sun, my moon, and all of my stars.”',
    stickerRight: 'sakura',
    paragraphs: [
      { text: 'HAPPY ANNIVERSARY, MY LOVE.', kind: 'lead-bold' },
      { text: 'Baby,' },
      {
        text: "I have been sitting here trying to write this letter, and honestly, I don't know how to begin.",
      },
      { text: "Not because I don't have anything to say, but because I have too much to say." },
      {
        text: "There are so many things I have wanted to tell you, so many little moments I keep remembering, so many feelings that I haven't always known how to express. And somehow, every time I try to put them into words, I feel like the words are never enough.",
      },
      {
        text: "I wish, just for a moment, you could look inside my heart and see how much space you've made for yourself there.",
      },
      {
        text: 'I wish you could see how many ordinary moments have become precious to me simply because you were a part of them.',
      },
      {
        text: 'And I wish you knew how genuinely grateful I am that, out of all the people I could have met in this world, I got to meet you.',
      },
      {
        text: 'Cianna, you are one of the most beautiful blessings life has given me.',
        kind: 'cutout-bold',
      },
      {
        text: "I don't say that just because you're my girlfriend, my baby, or the girl I call my wife. I say it because of the person you are. Because of your heart. Because of the way you care. Because of the kindness you show, sometimes without even realising it.",
      },
      { text: 'I love you so much, baby.', kind: 'short-echo' },
      {
        text: "And I hope that even on the days when I don't express it properly, you never have to wonder whether you are loved and appreciated.",
      },
    ],
  },
  {
    id: 'sec-care',
    tabLabel: 'Little Things',
    sectionHeading: 'THE LITTLE THINGS YOU DO THAT MEAN EVERYTHING TO ME',
    mood: 'care',
    kraftBadge: 'Sweetheart,',
    stickerLeft: 'bears',
    stickerRight: 'evileye',
    cutoutQuote: '“You’re my favorite person.”',
    paragraphs: [
      { text: 'You know what I find so beautiful about you?' },
      {
        text: "It's that you probably don't even realise how many times you've made my day better without doing anything extraordinary.",
      },
      { text: 'Sometimes it is just your message.', kind: 'short-echo' },
      { text: "Sometimes it is you asking whether I've eaten.", kind: 'short-echo' },
      {
        text: "Sometimes it is you telling me to sleep because I've stayed awake for too long.",
        kind: 'short-echo',
      },
      {
        text: "Sometimes it is you scolding me for drinking beer, reminding me to look after myself, or getting annoyed because I don't listen to your advice.",
      },
      {
        text: "And baby, the funniest thing is that sometimes you genuinely sound like you're giving a lecture to a little child. 😭",
      },
      { text: 'But do you know what?' },
      { text: 'I love those moments.', kind: 'short-echo' },
      {
        text: "I love knowing that somewhere in your day, you remember to check whether I'm okay. I love that you notice the little things. I love that you don't always need a big reason to show that you care.",
      },
      {
        text: 'Sometimes you say something so ordinary, and I just sit there thinking about how lucky I am to have someone who worries about these little details.',
      },
      {
        text: 'You taught me that sometimes love doesn\'t arrive in grand speeches. Sometimes it sounds like "Did you eat?", "Go sleep", and "Take care of yourself."',
        kind: 'cutout-bold',
      },
      { text: 'And those little sentences from you have a special place in my heart.' },
      { text: 'There is something else I want you to know.' },
      {
        text: "Sometimes your way of caring reminds me of my mumma. Not because I expect you to take anyone's place, and not because I ever want that responsibility to fall on you. It's just that the warmth in your little reminders, your concern, and even your scolding touches a very soft part of me.",
      },
      { text: 'There are certain kinds of care that stay with you.' },
      { text: 'And yours has stayed with me.', kind: 'short-echo' },
      {
        text: 'I hope I never become so accustomed to your kindness that I forget how precious it is.',
      },
      {
        text: 'I hope I never treat your efforts as something I am automatically entitled to.',
      },
      { text: 'I want to notice them. Appreciate them. And give that same care back to you.' },
      {
        text: "Because, baby, you deserve to be someone's priority too.",
        inlineBoldPhrase: "you deserve to be someone's priority too.",
      },
      {
        text: "You deserve someone who asks whether you have eaten. Someone who notices when you're tired. Someone who listens when you have had a difficult day. Someone who reminds you that you don't always have to be strong.",
      },
      { text: 'I want to be that person for you, too.' },
    ],
  },
  {
    id: 'sec-college',
    tabLabel: 'College World',
    sectionHeading: 'OUR LITTLE COLLEGE WORLD',
    mood: 'college',
    kraftBadge: 'memories',
    stickerLeft: 'penguins',
    polaroidNote: {
      title: 'CNSS Lab • DBMS • K-Means',
      caption: '“SEE YOUR COMPUTER!” — meanwhile I was getting distracted by you 😭❤️',
      dateTag: 'College World',
    },
    paragraphs: [
      { text: 'Oh, Cianna.' },
      {
        text: 'I genuinely wish I could collect all our college memories and keep them somewhere safe, so that even years from now, I could sit with you and remember how everything started.',
      },
      { text: "I don't think you realise how much I love those little moments." },
      { text: 'The way you smile at me when I look at you.', kind: 'short-echo' },
      {
        text: "The way we sometimes catch each other's eyes and just stare.",
        kind: 'short-echo',
      },
      {
        text: "Those moments when neither of us says anything, but somehow there's still so much happening in that little exchange.",
      },
      { text: "I wonder whether you know how many times I've replayed those moments in my head." },
      {
        text: "Sometimes I remember your smile in the middle of a completely ordinary day, and suddenly I'm smiling too.",
      },
      { text: 'I love our CNSS lab memories.', kind: 'short-echo' },
      {
        text: 'The fun we had, the silly conversations, the little moments when we were supposed to be concentrating, and all those things that made college feel like more than just lectures, experiments and submissions.',
      },
      { text: 'And baby, the DBMS file mystery!' },
      { text: 'HOW CAN I EVER FORGET THAT? 😭' },
      {
        text: 'That whole aadha mystery of my DBMS file, the way you supported me, helped me figure things out and stayed involved in my little academic confusion.',
      },
      { text: "Then there's K-means." },
      { text: 'You teaching me, explaining things, and telling me:' },
      { text: '"SEE YOUR COMPUTER!"', kind: 'cutout-bold' },
      {
        text: 'And there I was, apparently looking at the computer, but somehow getting distracted by you.',
      },
      { text: 'Baby, I promise I was trying. 😭❤️' },
      { text: 'But honestly, I love that we have these memories.' },
      {
        text: 'I love that we have little stories that nobody else would understand the same way we do.',
      },
      {
        text: 'I love that one day we can randomly bring up something from college and immediately know exactly what the other person is talking about.',
      },
      { text: "Maybe these moments don't look extraordinary to anyone else." },
      { text: "But they're ours.", kind: 'short-echo' },
      { text: 'And that makes them extraordinary to me.', kind: 'short-echo' },
    ],
  },
  {
    id: 'sec-falling',
    tabLabel: 'Falling For You',
    sectionHeading: 'THE GIRL I KEEP FALLING FOR',
    mood: 'care',
    kraftBadge: 'Cutie',
    stickerRight: 'bunny',
    cutoutQuote: '“you are my sunshine”',
    paragraphs: [
      { text: 'Baby, I wish you could see yourself through my eyes.' },
      { text: "And please, I'm not just talking about your beauty." },
      {
        text: "Of course, I think you're incredibly beautiful. Sometimes I genuinely get lost looking at you, and I don't even know how to explain what goes through my mind.",
      },
      { text: 'But there is so much more to you than that.' },
      { text: 'I love your heart.', kind: 'short-echo' },
      { text: 'I love the way you care.', kind: 'short-echo' },
      { text: 'I love the way you speak about the things that matter to you.', kind: 'short-echo' },
      {
        text: 'I love how you can be serious one moment and completely silly the next.',
        kind: 'short-echo',
      },
      {
        text: 'I love your little habits, your random thoughts, your stories, your reactions, your expressions, and all those tiny things that make you unmistakably you.',
      },
      { text: 'I even love listening to your childhood stories.' },
      {
        text: "That little story about the aunty who gave you fruits, and how little Cianna decided that she didn't want them and gave them back. 😭",
      },
      { text: "I wasn't there, but I can imagine you being that little stubborn child." },
      {
        text: 'And I love hearing about the person you were before I knew you, because every story teaches me something new about the girl I love today.',
      },
      { text: 'And yes, I remember your two V names too. 🙄😭' },
      {
        text: 'I could never write about us without mentioning the little things that make me laugh.',
      },
      {
        text: "Baby, I don't want you to think that you have to look beautiful, behave perfectly, be cheerful or constantly make me happy to be loved.",
      },
      { text: "You don't." },
      { text: 'I want you to feel comfortable being yourself.' },
      { text: "Even on the days when you're tired.", kind: 'short-echo' },
      { text: "Even when you're frustrated.", kind: 'short-echo' },
      { text: "Even when things don't go as planned.", kind: 'short-echo' },
      {
        text: "Even when you don't have the energy to explain what's bothering you.",
        kind: 'short-echo',
      },
      {
        text: "I don't want to love only the version of you that smiles. I want to appreciate the real person behind that smile, too.",
        kind: 'cutout-bold',
      },
      { text: 'You are already enough, Cianna.', kind: 'short-echo' },
      { text: 'Not because of what you do for me.' },
      { text: 'Not because of how much you help me.' },
      { text: 'Not because of how often you make me happy.' },
      { text: 'Just because you are you.', kind: 'short-echo' },
    ],
  },
  {
    id: 'sec-strength',
    tabLabel: 'Your Courage',
    sectionHeading: 'THE TIMES WHEN YOU WERE THERE',
    mood: 'strength',
    kraftBadge: '11:11 Make a wish',
    stickerRight: 'red-string',
    cutoutQuote: '“my heart is all yours”',
    paragraphs: [
      { text: 'There is one part of this letter that is especially difficult for me to write.' },
      {
        text: 'Because when I think about the difficult periods of my life, I remember how much your presence meant to me.',
      },
      {
        text: 'There were times when I felt overwhelmed, when things seemed heavy, and when I struggled to find the words to explain what was going on inside me.',
      },
      { text: 'And you listened.', kind: 'short-echo' },
      { text: "You didn't make me feel like my feelings were insignificant." },
      {
        text: 'You reminded me to keep going, to take life one day at a time, and to remember that my life mattered.',
      },
      { text: 'Baby, I will always be grateful for the kindness you showed me during those times.' },
      { text: 'I remember that you told me to live for myself.' },
      { text: 'And I want you to know that I took those words seriously.' },
      {
        text: 'My life is worth caring for, and I want to keep building it with hope, with the support of the people who care about me, and with the opportunity to share many more beautiful memories with you.',
      },
      {
        text: 'I also want you to know that you never have to carry all my difficult feelings alone. I want us both to be able to ask for support, to lean on people we trust, and to take care of ourselves.',
      },
      { text: 'You deserve that peace, too.' },
      {
        text: 'And when I think about your own journey, especially everything you have gone through with cancer, my heart fills with admiration for you.',
      },
      { text: 'I wish I could have made some of those difficult days easier for you.' },
      { text: 'I wish you never had to feel that you had to carry everything by yourself.' },
      {
        text: "But more than anything, I hope you know that I see you beyond the difficult things you've faced.",
      },
      { text: "You're not just someone who has been strong." },
      { text: "You're Cianna.", kind: 'short-echo' },
      { text: 'The girl with the beautiful smile.', kind: 'short-echo' },
      { text: 'The girl who teaches me things.', kind: 'short-echo' },
      { text: 'The girl who has childhood stories I love listening to.', kind: 'short-echo' },
      { text: 'The girl who has dreams of her own.', kind: 'short-echo' },
      {
        text: 'The girl who deserves to experience happiness without having to earn it through strength.',
        kind: 'short-echo',
      },
      {
        text: 'You deserve a life filled with beautiful days, baby. And I hope I get to celebrate so many of them beside you.',
        kind: 'cutout-bold',
      },
    ],
  },
  {
    id: 'sec-giveback',
    tabLabel: 'Giving Back',
    sectionHeading: "I'VE RECEIVED SO MUCH CARE FROM YOU. NOW I WANT TO GIVE IT BACK.",
    mood: 'strength',
    kraftBadge: 'You’re mine',
    paragraphs: [
      { text: "Sometimes I sit and think about the things you've done for me." },
      { text: 'Your patience.', kind: 'short-echo' },
      { text: 'Your time.', kind: 'short-echo' },
      { text: 'Your comfort.', kind: 'short-echo' },
      { text: 'Your support.', kind: 'short-echo' },
      { text: 'Your little lectures.', kind: 'short-echo' },
      { text: 'Your encouragement.', kind: 'short-echo' },
      { text: 'Your shoulders when I needed somewhere to rest.', kind: 'short-echo' },
      { text: "And I wonder whether I've shown you properly how much I value all of it." },
      {
        text: "Sometimes I feel like I've had so much to say thank you for that even saying those two words feels too small.",
      },
      {
        text: "But baby, I don't want this relationship to be a list of things you have done for me and things I owe you.",
      },
      { text: "I don't want you to feel that you must keep giving and giving to be loved." },
      { text: 'I want to give, too.' },
      { text: "I want to know when you're having a bad day.", kind: 'short-echo' },
      {
        text: "I want to celebrate when you achieve something you've been working towards.",
        kind: 'short-echo',
      },
      {
        text: 'I want to listen to your random stories, even when they have absolutely no connection to anything we were discussing five minutes ago.',
        kind: 'short-echo',
      },
      { text: 'I want to encourage you when you doubt yourself.', kind: 'short-echo' },
      {
        text: 'I want to remind you how capable you are when somebody makes you feel otherwise.',
        kind: 'short-echo',
      },
      { text: 'I want to remember the little things that matter to you.', kind: 'short-echo' },
      {
        text: 'I want to learn how to comfort you in the way that feels right for you.',
        kind: 'short-echo',
      },
      {
        text: "I want to become better at understanding you instead of simply assuming I know what you're feeling.",
        kind: 'short-echo',
      },
      {
        text: "I want you to have the same freedom to be vulnerable with me that you've given me with you.",
        kind: 'short-echo',
      },
      {
        text: 'And I want you to feel loved even when you have absolutely nothing to give that day.',
        kind: 'short-echo',
      },
      { text: 'Because you are not valuable to me because of what you do.' },
      { text: 'You are valuable to me because you are you.', kind: 'cutout-bold' },
    ],
  },
  {
    id: 'sec-dreams',
    tabLabel: 'Our Future',
    sectionHeading: 'OUR LITTLE PLANS, OUR BIG FUTURE',
    mood: 'dreams',
    kraftBadge: 'my beautiful dream',
    stickerRight: 'ducks',
    polaroidNote: {
      title: 'Someday Together',
      caption: 'Northern Lights • Little Beach Wedding • Taare Zameen Par • Mountains',
      dateTag: 'Our Big Future',
    },
    paragraphs: [
      { text: "And now, baby, let's talk about the future." },
      { text: 'Our Northern Lights.', kind: 'short-echo' },
      { text: 'Our little beach wedding.', kind: 'short-echo' },
      { text: 'Watching Taare Zameen Par together.', kind: 'short-echo' },
      { text: 'Going away to the mountains.', kind: 'short-echo' },
      {
        text: 'All those conversations where we start with one random topic and somehow end up imagining an entire lifetime.',
      },
      {
        text: "I don't know how many of those plans will happen exactly the way we imagine them today.",
      },
      { text: 'Maybe some things will change.' },
      { text: 'Maybe life will surprise us.' },
      { text: "Maybe we'll laugh someday about how seriously we planned everything." },
      { text: 'But I hope we never lose the happiness of dreaming together.' },
      {
        text: "Because when I imagine those things, what makes them beautiful isn't just the destination.",
      },
      { text: "It's the thought of sharing those experiences with you." },
      {
        text: "I imagine us looking at the Northern Lights and having a moment where neither of us knows what to say.",
      },
      { text: 'I imagine us watching our favourite movie and discussing it afterwards.' },
      {
        text: "I imagine the mountains, the quiet, the conversations, and the memories we haven't even made yet.",
      },
      { text: 'But you know what I look forward to even more?' },
      { text: 'The ordinary days.', kind: 'short-echo' },
      { text: 'The days when we have no special plans.' },
      { text: 'The days when we are both busy.' },
      {
        text: 'The days when one of us is tired and the other makes a little effort to cheer them up.',
      },
      { text: 'The days when we sit together and talk about absolutely nothing.' },
      { text: "Because I don't just want a beautiful future full of big occasions." },
      {
        text: 'I want a beautiful everyday life with room for both of us to grow.',
        kind: 'cutout-bold',
      },
      {
        text: 'I want us to keep learning, keep laughing, keep understanding one another and keep discovering new things about each other.',
      },
      { text: 'I want to keep seeing that smile of yours.' },
      {
        text: "And I hope, years from now, when we look back at our college days, we'll laugh at how much we didn't know about the beautiful memories we were making.",
      },
    ],
  },
  {
    id: 'sec-closing',
    tabLabel: 'Always Yours',
    sectionHeading: 'AND FINALLY, MY BABY...',
    mood: 'closing',
    kraftBadge: 'you. i truly love you',
    stickerRight: 'kiss',
    cutoutQuote: '“you. i truly love you, with all my heart.”',
    paragraphs: [
      { text: 'I want to thank you.' },
      { text: 'Not a small thank you.' },
      { text: 'Not the kind I say casually at the end of a conversation.' },
      { text: 'I mean a thank you from the deepest part of my heart.' },
      { text: 'Thank you for entering my life.', kind: 'short-echo' },
      { text: 'Thank you for letting me know you.', kind: 'short-echo' },
      { text: 'Thank you for your patience when I get confused.', kind: 'short-echo' },
      { text: "Thank you for your concern when I don't take proper care of myself.", kind: 'short-echo' },
      { text: 'Thank you for helping me with my academic disasters.', kind: 'short-echo' },
      { text: 'Thank you for teaching me K-means.', kind: 'short-echo' },
      { text: 'Thank you for the DBMS mystery.', kind: 'short-echo' },
      { text: 'Thank you for our CNSS lab memories.', kind: 'short-echo' },
      { text: 'Thank you for those little smiles and stares.', kind: 'short-echo' },
      { text: 'Thank you for listening to my endless nonsense.', kind: 'short-echo' },
      { text: 'Thank you for sharing your childhood stories.', kind: 'short-echo' },
      { text: 'Thank you for telling me about your dreams.', kind: 'short-echo' },
      { text: 'Thank you for trusting me with your feelings.', kind: 'short-echo' },
      { text: 'Thank you for being there during difficult periods.', kind: 'short-echo' },
      { text: 'And thank you for allowing me to be part of your life.', kind: 'short-echo' },
      { text: "But there's something I want to promise you." },
      { text: "I don't want this letter to be the most beautiful thing I ever give you." },
      {
        text: "I want the way I treat you from tomorrow onwards to be even more beautiful than anything I've written here.",
      },
      { text: 'I want you to feel appreciated in ordinary moments.', kind: 'short-echo' },
      { text: 'I want you to feel respected when we disagree.', kind: 'short-echo' },
      { text: 'I want you to feel heard when you speak.', kind: 'short-echo' },
      { text: 'I want you to feel supported when you have a difficult day.', kind: 'short-echo' },
      {
        text: 'I want you to be able to pursue your dreams without feeling that you have to make yourself smaller for anybody.',
      },
      {
        text: 'I want to keep growing as a person, not just for our relationship, but because I want to become someone who brings kindness and goodness into the lives of the people I love.',
      },
      { text: 'And I want you to have the same space to grow.' },
      { text: 'Baby, I cannot promise that life will always be easy.' },
      {
        text: "I cannot promise that we'll never misunderstand each other or have difficult conversations.",
      },
      {
        text: 'But I can promise that I want to keep learning how to love you with patience, honesty, respect and care.',
      },
      { text: "I want us to keep choosing kindness, even when we're upset." },
      { text: "I want us to remember that we're two people learning and growing together." },
      { text: 'And I want us to never stop appreciating the little things.' },
      {
        text: 'CIANNA, IF I COULD SAY ONE LAST THING TO YOU, IT WOULD BE THIS:',
        kind: 'cutout-bold',
      },
      {
        text: 'I hope you never look at yourself and wonder whether you have made a difference in my life.',
      },
      { text: 'You have.', kind: 'short-echo' },
      { text: 'I hope you never think that your little acts of care are forgettable.' },
      { text: "They aren't.", kind: 'short-echo' },
      { text: 'I hope you never feel that you have to be perfect to deserve love.' },
      { text: "You don't.", kind: 'short-echo' },
      {
        text: 'And I hope that whenever you read this letter again, you remember that somewhere in this world there is a boy who remembers the way you smile at him, the way you tell him to look at his computer, the way you teach him things, the way you tell him to eat and sleep, and all those tiny moments that make you the person he loves so dearly.',
      },
      { text: 'I wish I could go back to the first day and tell myself:' },
      {
        text: '"One day, you\'ll meet Cianna. You won\'t know yet how important she will become. You\'ll make so many silly memories together. She\'ll teach you things, help you through things, laugh with you, care about you and become someone whose everyday presence you treasure. So please, don\'t take those ordinary moments for granted."',
        kind: 'quote-block',
      },
      {
        text: "And if I could meet that version of myself now, I would tell him that I'm grateful he got to experience all of it.",
      },
      { text: 'Because I got to know you, baby.', kind: 'short-echo' },
      { text: 'I got to see your smile.', kind: 'short-echo' },
      { text: 'I got to hear your stories.', kind: 'short-echo' },
      { text: 'I got to learn from you.', kind: 'short-echo' },
      { text: 'I got to share so many little moments with you.', kind: 'short-echo' },
      {
        text: "And I got to love someone whose kindness has touched my life in a way I'll always remember.",
      },
      { text: 'HAPPY ANNIVERSARY, MY BEAUTIFUL CIANNA. ❤️', kind: 'cutout-bold' },
      { text: 'Thank you for being the girl I get to call my favourite person.', kind: 'short-echo' },
      { text: 'Thank you for being my little diamond.', kind: 'short-echo' },
      { text: 'Thank you for being my angel.', kind: 'short-echo' },
      { text: 'Thank you for being my home.', kind: 'short-echo' },
      { text: 'And thank you for being the person you are.', kind: 'short-echo' },
      { text: 'I hope life gives you a thousand reasons to smile.' },
      { text: 'I hope your dreams find their way to you.' },
      { text: 'I hope you always feel loved, respected, safe and appreciated.' },
      {
        text: 'And I hope that, as we grow older, we never forget the two people who once sat in college, exchanged little smiles, had fun in CNSS lab, solved DBMS mysteries, discussed K-means, and dreamed about a beautiful future.',
      },
      { text: 'Because those two people will always be a very special part of our story.' },
      { text: 'I LOVE YOU, CIANNA.', kind: 'cutout-bold' },
      { text: 'To the sun and back.', kind: 'short-echo' },
      { text: 'To all the stars we keep looking at.', kind: 'short-echo' },
      { text: 'To every mountain we dream of visiting.', kind: 'short-echo' },
      {
        text: 'To every ordinary morning and every beautiful evening still waiting for us.',
        kind: 'short-echo',
      },
      { text: "And to all the little memories we haven't made yet.", kind: 'short-echo' },
      {
        text: 'I choose to keep getting to know you, keep appreciating you, and keep loving the person you are.',
        kind: 'cutout-bold',
      },
      { text: 'Mmmmmmmmmwaaaaaaaaaahhhhh, my baby. 😭❤️💋', kind: 'sign-off-kiss' },
      { text: 'Happy Anniversary, my wife.', kind: 'sign-off-bold' },
      { text: 'Always with love,\nYour Elwin. ❤️', kind: 'sign-off-multiline' },
    ],
  },
];

export const POEM_TITLE = 'If The Stars Could Speak, They Would Whisper Your Name ❤️';
export const POEM_SUBTITLE = 'A poem for my Cianna';

export const POEM_STANZAS: PoemStanza[] = [
  {
    lines: [
      'If I could gather every star in the sky,',
      "I'd write your name across the night,",
      'For even the brightest stars above',
      'Could never match your beautiful light.',
    ],
  },
  {
    lines: [
      'If I could borrow the words of the moon,',
      "I'd ask it to tell you what I feel,",
      'That somewhere between ordinary days,',
      'You became something incredibly real.',
    ],
  },
  {
    lines: [
      'You came into my life so quietly,',
      'Yet changed so many things within,',
      'You turned my simplest days to memories,',
      'And made my ordinary world feel like a dream.',
    ],
  },
  {
    lines: [
      'I fell for the girl behind the smile,',
      'For the heart that cares so endlessly,',
      'For the one who says, "Go sleep, you idiot,"',
      'And worries when I forget to eat. 😭',
    ],
  },
  {
    lines: [
      'I fell for the little lectures,',
      'The random stories, the silly talks,',
      'The way you tell me, "See your computer,"',
      'While my eyes forget where they should look.',
    ],
  },
  {
    lines: [
      'I fell for those little college moments,',
      'Those smiles we exchange without a sound,',
      'The CNSS memories, the DBMS mystery,',
      "And the happiness I found when you're around.",
    ],
  },
  {
    lines: [
      'I fell for the girl who taught me K-means,',
      "Who helped me when I couldn't understand,",
      'Who probably never realised that sometimes',
      'My favourite lesson was simply holding her hand.',
    ],
  },
  {
    lines: [
      'And if someday we grow older,',
      'And our college days become memories,',
      'I hope we still laugh about those little moments,',
      'And remember how beautiful they used to be.',
    ],
  },
  {
    lines: [
      "I don't need a thousand sunsets,",
      "I don't need a million skies,",
      "I'd rather have one ordinary morning",
      'With you smiling beside my eyes.',
    ],
  },
  {
    lines: [
      'I want the mountains we dream about,',
      'The Northern Lights dancing above,',
      'The beach where we imagine our wedding,',
      'And a lifetime filled with gentle love.',
    ],
  },
  {
    lines: [
      'I want the quiet days and noisy ones,',
      'The laughter and the silly fights,',
      'The random stories before we sleep,',
      "And the comfort of knowing we're alright.",
    ],
  },
  {
    lines: [
      'And when the world feels heavy for you,',
      'When your smile needs somewhere to rest,',
      'I hope I can be a little comfort,',
      "Just as you've been one of my best.",
    ],
  },
  {
    lines: [
      "You don't have to be an angel,",
      "You don't have to be strong every day,",
      "You don't have to hide your tears,",
      'Or pretend that everything is okay.',
    ],
  },
  {
    lines: [
      'I want to love your happy moments,',
      'And understand your difficult ones too,',
      'Not just the beautiful things you show the world,',
      'But the quiet, complicated parts of you.',
    ],
  },
  {
    lines: [
      "Because you're more than all the things you do,",
      'More than the care you give away,',
      "You're a beautiful soul deserving of love,",
      'On every ordinary day.',
    ],
  },
  {
    lines: [
      'And if I ever run out of words,',
      'If my poems cannot explain,',
      'Just look at all the little things I do,',
      'And know my love is still the same.',
    ],
  },
  {
    lines: [
      'I wish I could meet the little girl you were,',
      'And tell her something sweet and true:',
      'One day, someone will treasure your smile,',
      'And that someone will be lucky to know you.',
    ],
  },
  {
    lines: [
      'And if I could meet my younger self,',
      "I'd tell him something too:",
      "One day, you'll meet a girl named Cianna,",
      'And life will become more beautiful because of her too.',
    ],
  },
  {
    lines: [
      "So here's my little promise,",
      'Not written in the stars above,',
      'But in the everyday moments ahead:',
      "I'll keep choosing kindness, patience and love.",
    ],
  },
  {
    lines: [
      'And when the stars have changed their places,',
      'And the years have quietly passed us by,',
      "I hope we're still looking at each other,",
      'Finding little reasons to smile.',
    ],
  },
  {
    lines: [
      'For if I had a thousand lifetimes,',
      'And a thousand chances to begin,',
      "I'd still be grateful for this story,",
      'For the day your world crossed mine.',
    ],
  },
  {
    bold: true,
    lines: [
      "You're my favourite thought, my sweetest prayer,",
      'My little diamond beyond compare.',
      "My beautiful Cianna, my heart's favourite view,",
      "And one of life's loveliest gifts is you.",
    ],
  },
  {
    lines: ['I love you beyond the stars,', 'Beyond the moon, beyond the blue.'],
  },
  {
    bold: true,
    lines: [
      'And if the whole universe asked me',
      'What my favourite part of it was,',
      "I'd simply say:",
    ],
  },
  {
    bold: true,
    highlightEndHeart: true,
    lines: ['"Her name is Cianna." ❤️'],
  },
  {
    spacing: 'closing',
    lines: ['Forever your Elwin. 💋'],
  },
];
