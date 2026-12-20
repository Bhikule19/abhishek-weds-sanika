/* ------------------------------------------------------------------
   SETTINGS: every name, date, time, link and line of text is here.
   Change the words between the quotes, save, and reload the page.
   en = English (shown first), mr = Marathi (the language button).
   The English page mixes in Marathi. Any Marathi letters on it
   are shown in the Marathi font by themselves.
   ------------------------------------------------------------------ */
window.INVITE = {
  muhurta: '2027-01-02T17:56:00+05:30',      // the countdown ends here
  calendar: { start: '20270102T122600Z', end: '20270102T173000Z' }, // same day in world time: 5:56 PM to 11 PM
  month: { year: 2027, month: 1, day: 2 },
  directions: 'https://maps.app.goo.gl/7S7KBdjZgDiZDfKK9',
  // The song: "Man Dhaga Dhaga" (karaoke), from originals/29, cut to the music (1.85 s to 109.8 s) and looped.
  // To change it, put the file in audio/ and write its path here. Leave it '' for no music.
  song: 'audio/man-dhaga-dhaga.mp3',
  songVolume: 0.75,
  // Send your wishes and Share your photos: the web app link of the Google script (backend/SETUP.md explains it),
  // like 'https://script.google.com/macros/s/AKfy.../exec'. While it is empty, both sections stay hidden.
  formUrl: '',
  // true shows both sections as a preview: they can be filled in, but nothing is sent. Keep it false on the real site.
  formPreview: false,
  // Photo booth: each tap on the booth prints a strip of three of these photos, top to bottom, in this order.
  // Photos are cut a little wider than tall (640 x 518 pixels). With six, the strips take turns.
  booth: [   // top, middle, bottom of the strip
    { src: 'img/booth-laugh.webp', alt: 'Abhishek and Sanika laughing together in front of a wall of pastel flowers, he leaning into her shoulder' },
    { src: 'img/booth-bw.webp', alt: 'A black-and-white photo of Abhishek and Sanika forehead to forehead, eyes closed and smiling' },
    { src: 'img/booth-forehead.webp', alt: 'Abhishek and Sanika forehead to forehead and smiling, in ivory and blush, among flowers and candles' }
  ],

  en: {
    otherLanguage: 'मराठी',
    invocation: '|| श्री गणेशाय नमः ||',
    groom: 'Abhishek', and: '&', bride: 'Sanika',
    coverLine: 'The wedding of',
    date: 'Saturday, 2 January 2027',
    pull: 'Pull the pearls', skip: 'Skip opening', replay: 'Replay opening',
    down: 'Our invitation',

    inviteTitle: ['सस्नेह निमंत्रण', 'Our Invitation'],
    pullThread: 'Pull the thread', pullLabel: 'Pull the thread to open the invitation',
    inviteLine: 'Join us in celebrating the wedding of',
    groomFull: 'Mr. Abhishek', groomOf: 'son of', groomParents: 'Mrs. Geeta &\nMr. Gulab Kondiba Bhikule',
    brideFull: 'Ms. Sanika', brideOf: 'daughter of', brideParents: 'Mrs. Manisha &\nMr. Shailesh Mahadev Khot',

    dateTitle: ['शुभ दिवस', 'Save the Date'],
    monthName: 'January', yearName: '2027',
    weekdays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    dateLine: 'Saturday, 2 January', dateTime: '5:56 PM',
    addCalendar: 'Add to calendar',

    eventsTitle: ['मंगल सोहळा', 'The Celebrations'],
    // Each event is one card. Scrolling down slides the cards sideways. "kicker" is the small Marathi name above.
    events: [   // in the order of the day; js/sections.js has one picture for each (SHOTS), in the same order
      { kicker: 'वरात', name: 'Varaat', time: '3 PM', note: 'The groom arrives with music and dancing.' },
      { kicker: 'सीमांत पूजन', name: 'Simant Pujan', time: '3:30 PM', note: "The bride's family welcomes the groom." },
      { kicker: 'विवाह मुहूर्त', name: 'Vivah Muhurta', time: '5:56 PM', note: 'The moment we have been waiting for.' },
      { kicker: 'स्नेहभोजन', name: 'Dinner', time: '7 PM onwards', note: '' },
      { kicker: 'रिसेप्शन', name: 'Reception', time: '8 PM onwards', note: 'Come, bless us and celebrate with us.' }
    ],

    wearTitle: ['पेहराव', 'What to Wear'],   // words chosen by Abhishek; a second item shows as a softer line under the first
    wear: [
      { name: 'Vidhi', style: 'Theme', items: ['Traditional Maharashtrian clothes'] },
      { name: 'Reception', style: 'Theme', items: ['Glitter and Glam', 'Sequins, sparkle and your brightest smile'] }
    ],

    venueTitle: ['विवाहस्थळ', 'Wedding Land'],
    venueName: 'Wedding Land, Turbhe',
    venueAddress: 'Sector 7, Turbhe MIDC Industrial Area,\nPawne, Navi Mumbai 410208',
    venueButton: 'Get directions',

    countTitle: ['प्रतीक्षा', 'Counting the Days'],
    countUnits: ['days', 'hours', 'minutes', 'seconds'],
    countLine: 'until the muhurta, 5:56 PM',
    countDone: 'The muhurta is here',

    boothTitle: ['क्षणचित्रे', 'Photo Booth'],
    boothLine: 'A photo booth awaits you at the wedding. Strike a pose and take home a strip of memories!',
    boothLabel: 'Photo booth: tap to take three photos and print a photo strip',
    boothHint: 'Tap the screen and smile!', boothSmile: 'Smile!',
    boothReady: 'Your photo strip is ready! Tap the screen for another one.', boothError: 'Sorry, the booth got stuck. Please tap it again.',

    closing: 'Your presence and blessings are our most precious gift.',
    withLove: 'With love,', families: 'the Bhikule & Khot families',

    wishTitle: ['शुभेच्छा', 'Send Your Wishes'],
    wishTo: 'to Abhishek & Sanika',
    nameLabel: 'Your name', wishLabel: 'Your wishes', wishSend: 'Send wishes',
    sending: 'Sending…', wishDone: 'Thank you! Your wishes have reached us.',
    needName: 'Please write your name.', needWish: 'Please write a few words.',
    formError: 'Sorry, that did not go through. Please try again.',
    photoTitle: ['आठवणी', 'Share Your Photos'],
    photoLine: 'Took a lovely photo? Send it to us here.',
    photoPick: 'Choose photos', photoLimit: 'Up to 20 at a time, 20 MB each', photoSend: 'Send photos',
    photoCount: '{n} chosen', photoSending: 'Sending photo {n} of {all}…',
    photoDone: 'Thank you! {n} photos have reached us.', photoOne: 'Thank you! Your photo has reached us.',
    photoSome: '{n} of {all} photos reached us. Please send the others again.',
    needPhoto: 'Please choose at least one photo.', notPhoto: 'Only photos can be sent.',
    tooBig: '{n} photos over 20 MB were left out.', tooMany: 'Only the first 20 were kept. Please send the rest next time.',

    menu: { title: 'Go to', open: 'Menu', close: 'Close', music: 'Music', mute: 'Turn music off', unmute: 'Turn music on',
      items: { invite: 'Our invitation', date: 'Save the date', events: 'The celebrations', booth: 'Photo booth', wear: 'What to wear', venue: 'Venue and directions', count: 'Countdown', wishes: 'Send your wishes', photos: 'Share your photos' } },
    calendarTitle: 'Abhishek & Sanika: Wedding',
    calendarDetails: 'Vivah Muhurta at 5:56 PM. Dinner from 7 PM, reception from 8 PM.',
    calendarPlace: 'Wedding Land, Turbhe, Sector 7, Turbhe MIDC Industrial Area, Pawne, Navi Mumbai 410208'
  },

  mr: {
    otherLanguage: 'English',
    invocation: '|| श्री गणेशाय नमः ||',
    groom: 'अभिषेक', and: 'व', bride: 'सानिका',
    coverLine: 'शुभविवाह',
    date: 'शनिवार, दि. २ जानेवारी २०२७',
    pull: 'मोत्यांची दोरी ओढा', skip: 'थेट पुढे', replay: 'पुन्हा उघडा',
    down: 'आमंत्रण',

    inviteTitle: ['आग्रहाचे', 'आमंत्रण'],
    pullThread: 'धागा ओढा', pullLabel: 'आमंत्रण उघडण्यासाठी धागा ओढा',
    inviteLine: 'आमच्या मुलांच्या शुभविवाहाचे\nआपणांस आग्रहाचे निमंत्रण',
    groomFull: 'चि. अभिषेक', groomOf: '', groomParents: 'सौ. गिता व श्री. गुलाब कोंडीबा भिकुले\nयांचे चिरंजीव',
    brideFull: 'चि. सौ. कां. सानिका', brideOf: '', brideParents: 'सौ. मनिषा व श्री. शैलेश महादेव खोत\nयांची कन्या',

    dateTitle: ['शुभ', 'दिवस'],
    monthName: 'जानेवारी', yearName: '२०२७',
    weekdays: ['र', 'सो', 'मं', 'बु', 'गु', 'शु', 'श'],
    dateLine: 'शनिवार, २ जानेवारी', dateTime: 'सायं. ५ वा. ५६ मि.',
    addCalendar: 'कॅलेंडरमध्ये जोडा',

    eventsTitle: ['मंगल', 'सोहळा'],
    events: [
      { kicker: '', name: 'वरात', time: 'दुपारी ३ वा.', note: 'नवरदेवाचे वाजत-गाजत आगमन.' },
      { kicker: '', name: 'सीमांत पूजन', time: 'दुपारी ३ वा. ३० मि.', note: 'वधूपक्षाकडून नवरदेवाचे स्वागत.' },
      { kicker: '', name: 'विवाह मुहूर्त', time: 'सायं. ५ वा. ५६ मि.', note: 'ज्या क्षणाची आम्ही वाट पाहत आहोत.' },
      { kicker: '', name: 'स्नेहभोजन', time: 'सायं. ७ नंतर', note: '' },
      { kicker: '', name: 'रिसेप्शन', time: 'रात्री ८ नंतर', note: 'या, आशीर्वाद द्या आणि आनंदात सहभागी व्हा.' }
    ],

    wearTitle: ['पेहराव', 'कसा असावा'],
    wear: [
      { name: 'विधी', style: 'पारंपरिक', items: ['महाराष्ट्रीय पोशाख'] },
      { name: 'रिसेप्शन', style: 'देखणा', items: ['झगमगाट', 'चमचमता पोशाख आणि हसरा चेहरा'] }
    ],

    venueTitle: ['विवाह', 'स्थळ'],
    venueName: 'वेडिंग लँड, तुर्भे',
    venueAddress: 'सेक्टर ७, तुर्भे एम.आय.डी.सी.,\nपावणे, नवी मुंबई - ४१०२०८',
    venueButton: 'रस्ता पाहा',

    countTitle: ['आता', 'थोडेच दिवस'],
    countUnits: ['दिवस', 'तास', 'मिनिटे', 'सेकंद'],
    countLine: 'विवाह मुहूर्त : सायं. ५ वा. ५६ मि.',
    countDone: 'मुहूर्ताची वेळ झाली',

    boothTitle: ['फोटो', 'बूथ'],
    boothLine: 'लग्नात आमचा फोटो बूथ तुमची वाट पाहत आहे. छान पोज द्या आणि आठवणींची फोटो-पट्टी घरी घेऊन जा!',
    boothLabel: 'फोटो बूथ: तीन फोटो काढून फोटो-पट्टी मिळवण्यासाठी टॅप करा',
    boothHint: 'स्क्रीनवर टॅप करा आणि हसा!', boothSmile: 'हसा!',
    boothReady: 'तुमची फोटो-पट्टी तयार आहे! दुसऱ्या पट्टीसाठी पुन्हा टॅप करा.', boothError: 'माफ करा, बूथ अडकले. कृपया पुन्हा टॅप करा.',

    closing: 'आपली उपस्थिती आणि आशीर्वाद हीच आमच्यासाठी अनमोल भेट.',
    withLove: 'निमंत्रक :', families: 'भिकुले व खोत परिवार',

    wishTitle: ['आपल्या', 'शुभेच्छा'],
    wishTo: 'अभिषेक व सानिका यांना',
    nameLabel: 'आपले नाव', wishLabel: 'आपल्या शुभेच्छा', wishSend: 'शुभेच्छा पाठवा',
    sending: 'पाठवत आहोत…', wishDone: 'धन्यवाद! आपल्या शुभेच्छा आमच्यापर्यंत पोहोचल्या.',
    needName: 'कृपया आपले नाव लिहा.', needWish: 'कृपया दोन शब्द लिहा.',
    formError: 'माफ करा, पाठवता आले नाही. कृपया पुन्हा प्रयत्न करा.',
    photoTitle: ['आठवणींचे', 'फोटो'],
    photoLine: 'छान फोटो काढलात? इथे आम्हाला पाठवा.',
    photoPick: 'फोटो निवडा', photoLimit: 'एका वेळी २० फोटो, प्रत्येकी २० MB पर्यंत', photoSend: 'फोटो पाठवा',
    photoCount: '{n} फोटो निवडले', photoSending: '{all} पैकी {n} वा फोटो पाठवत आहोत…',
    photoDone: 'धन्यवाद! {n} फोटो आमच्यापर्यंत पोहोचले.', photoOne: 'धन्यवाद! आपला फोटो आमच्यापर्यंत पोहोचला.',
    photoSome: '{all} पैकी {n} फोटो पोहोचले. उरलेले कृपया पुन्हा पाठवा.',
    needPhoto: 'कृपया किमान एक फोटो निवडा.', notPhoto: 'फक्त फोटो पाठवता येतात.',
    tooBig: '{n} फोटो २० MB पेक्षा मोठे, म्हणून वगळले.', tooMany: 'पहिले २० फोटो घेतले. उरलेले पुढच्या वेळी पाठवा.',

    menu: { title: 'येथे जा', open: 'यादी', close: 'बंद करा', music: 'संगीत', mute: 'संगीत बंद करा', unmute: 'संगीत सुरू करा',
      items: { invite: 'आमंत्रण', date: 'तारीख', events: 'मंगल सोहळा', booth: 'फोटो बूथ', wear: 'पेहराव', venue: 'विवाह स्थळ', count: 'उरलेले दिवस', wishes: 'शुभेच्छा पाठवा', photos: 'फोटो पाठवा' } },
    calendarTitle: 'अभिषेक व सानिका : शुभविवाह',
    calendarDetails: 'विवाह मुहूर्त : सायं. ५ वा. ५६ मि. स्नेहभोजन : सायं. ७ नंतर. रिसेप्शन : रात्री ८ नंतर.',
    calendarPlace: 'Wedding Land, Turbhe, Sector 7, Turbhe MIDC Industrial Area, Pawne, Navi Mumbai 410208'
  }
};
