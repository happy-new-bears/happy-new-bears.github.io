'use strict';
// Each pair shares a place in the grid, so changing bears can continue the conversation.
const galleryAlbums = [
 {
  title:'A Day in Stickers',
  onetwo:{
   cover:1075, intro:'Pick a sticker and I’ll tell you what I’m up to.',
   stickers:[
    [202,'Good morning','Morning! Are you awake yet?'],
    [18,'Coffee break','I’m on my first cup. How about you?'],
    [1150,'At the keyboard','One more line of code before lunch.'],
    [178,'At the blackboard','Can you draw a bear with just three circles?'],
    [1075,'Carrot hat','It’s a hat. It’s also a snack.'],
    [905,'Watermelon','I saved you the sweetest slice.'],
    [628,'Dance break','Five, six, seven, eight! Your turn.'],
    [724,'Movie time','I’ve got the screen. You bring the popcorn.'],
    [940,'Bedtime reading','One more page. Then I’ll turn out the light.']
   ]
  },
  nono:{
   cover:210, intro:'Hi, I’m Nono. Pick a sticker. I’ll tell you my side.',
   stickers:[
    [175,'A sleepy wave','I waved, didn’t I? That counts as awake.'],
    [794,'Breakfast bun','My paws are full. Can you hold my coffee?'],
    [1377,'Debugging','The bug only appears when you’re watching. Stay a minute?'],
    [1196,'Crayon portrait','Three circles and two ears. Does it look like me?'],
    [210,'Sheep disguise','I’m counting sheep. So far, just me.'],
    [349,'Little chef','I’m the chef. I have to taste every bite.'],
    [844,'Guitar practice','You dance. I’ll try to keep up.'],
    [837,'Beanbag nap','Wake me up for the good bit. Or the popcorn.'],
    [712,'Bedtime story','I’ve read this page three times. What happens next?']
   ]
  }
 },
 {
  title:'Out and About',
  onetwo:{
   cover:1086, intro:'Where shall we go today? Pick a sticker.',
   stickers:[
    [147,'Scooter ride','I’ll take the long way home. Want to come along?'],
    [1086,'Road trip','Hop in. I’ve got the tiny red car.'],
    [466,'Ready for takeoff','Still waiting for the propeller to lift me up.'],
    [1023,'Table tennis','That one caught the edge! Rematch?'],
    [654,'On the ice','Did you see that landing? I’m giving it a ten.'],
    [367,'Surf’s up','Who needs a surfboard?'],
    [1234,'Taking photos','Hold still. There’s sunshine on your face.'],
    [17,'Swing break','Can you give me a little push?'],
    [763,'Red shades','I brought my dancing shoes. And the shades.']
   ]
  },
  nono:{
   cover:1062, intro:'You pick the route. I’ll pack the snacks.',
   stickers:[
    [1062,'Scooter shortcut','Race you to the corner. Mind the bump!'],
    [209,'Shopping trolley','Is there room in the boot for all this?'],
    [754,'Bouncy ball','I got off the ground! Did you see?'],
    [612,'Outdoor gym','Count my reps for me. I lost track at two.'],
    [992,'Rocking horse','I’ve been riding for hours. Still here.'],
    [98,'Swim ring','I brought a spare ring. Shall we float?'],
    [1049,'Bubble tea in the park','This bench has room for two. Bring your tea.'],
    [207,'On the swings','Let’s see if we can swing in sync. Ready?'],
    [771,'Coffee and shades','I’m still half asleep. The shades help.']
   ]
  }
 },
 {
  title:'Festive Moments',
  onetwo:{
   cover:515, intro:'Pick a sticker to open a little holiday surprise.',
   stickers:[
    [1378,'Lunar New Year','Happy Lunar New Year! A little good luck for you.'],
    [565,'A valentine','Catch! I’ve sent a heart your way.'],
    [1293,'Mid-Autumn Festival','I cut the mooncakes into quarters. Pick a flavour!'],
    [274,'A Halloween spell','One tap of my wand and it’s the weekend.'],
    [631,'Pumpkin costume','I think I picked a pumpkin one size too big.'],
    [412,'Trick or treat','Trick or treat! I brought a bucket.'],
    [136,'Christmas jumper','Is it too early to wear my Christmas jumper?'],
    [515,'Christmas present','Surprise! Did you guess what was in the box?'],
    [881,'Starry scarf','My scarf is long enough to share.']
   ]
  },
  nono:{
   cover:1126, intro:'Nono here. Can you guess which holiday I dressed up for?',
   stickers:[
    [1362,'New Year greetings','I brought a little gold for good luck. Make a wish!'],
    [1343,'A tiny heart','Caught it! Here’s a tiny one for your pocket.'],
    [1375,'Mooncake tasting','I’ll take the quarter that looks like a whole moon.'],
    [752,'Midnight magic','Can your wand make the weekend a day longer?'],
    [507,'Pumpkin hat','Does this pumpkin make my ears look big?'],
    [795,'A little ghost','Boo! Be honest. Did I get you?'],
    [535,'Snow globe','A little shake, please. I’d like it to snow again.'],
    [1126,'Christmas stocking','I fit in the stocking. Now where do the sweets go?'],
    [226,'Scarf and stars','You take one end. I’ll untangle the other.']
   ]
  }
 }
];
if(typeof module!=='undefined')module.exports=galleryAlbums;
