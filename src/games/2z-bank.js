/* ---------- question bank for Sharp Sentence and Missing Link ----------
   The right answer is always written first; the game shuffles the choices. Text after # is the reason shown after a miss. */
const rows=s=>s.trim().split('\n').map(x=>x.split('#'));
const SPELL=rows(`
Definitely|Definately|Definitly#It has "finite" in the middle.
Separate|Seperate|Seperete#There is "a rat" in separate.
Necessary|Neccessary|Necesary#One collar, two sleeves: one c, two s.
Occurred|Occured|Ocurred#Double c and double r.
Accommodate|Accomodate|Acommodate#It is big enough for two c's and two m's.
Receive|Recieve|Receeve#i before e, except after c.
Rhythm|Rythm|Rhythym#Rhythm Helps Your Two Hips Move.
Embarrass|Embarass|Embaras#Two r's and two s's.
Calendar|Calender|Calandar#It ends in -dar.
Privilege|Priviledge|Privelege#There is no d in privilege.
Believe|Beleive|Belive#Never believe a lie: there is a "lie" in it.
Friend|Freind|Frend#A friend to the end: it ends -iend.
Weird|Wierd|Weerd#Weird breaks the i before e habit.
Achieve|Acheive|Achive#i before e here.
Address|Adress|Addres#Two d's and two s's.
Beginning|Begining|Beggining#One g, two n's.
Business|Buisness|Busness#It starts with "busi".
Committee|Commitee|Comittee#Double m, double t, double e.
Conscious|Concious|Consious#There is a "sci" in the middle.
Disappear|Dissapear|Disapear#dis + appear: one s, two p's.
Disappoint|Dissapoint|Disapoint#dis + appoint: one s, two p's.
Environment|Enviroment|Envirnment#Remember the "iron" in environment.
February|Febuary|Februry#Say the first r: Feb-ru-ary.
Government|Goverment|Govenment#Govern + ment.
Height|Hight|Heighth#It ends in -ght, with an e.
Immediately|Immediatly|Imediately#Double m, and keep the e.
Independent|Independant|Indipendent#It ends in -ent.
Library|Libary|Librery#Say both r's.
Millennium|Millenium|Milennium#Double l and double n.
Mischievous|Mischievious|Mischevous#Three syllables: mis-chie-vous.
Neighbour|Nieghbour|Neighber#ei, as in "eight".
Noticeable|Noticable|Noticeible#Keep the e so the c stays soft.
Parallel|Paralel|Parrallel#Two l's together, then one.
Possession|Posession|Possesion#Two pairs of s.
Publicly|Publically|Publicaly#Public + ly.
Questionnaire|Questionaire|Questionnare#Two n's.
Recommend|Reccommend|Recomend#re + commend.
Restaurant|Restarant|Restraunt#It goes res-tau-rant.
Schedule|Shedule|Schedual#It starts with "sch".
Successful|Succesful|Successfull#Double c, double s, one l at the end.
Tomorrow|Tommorow|Tomorow#One m, two r's.
Truly|Truely|Truley#The e in true drops.
Until|Untill|Untl#Only one l.
Vacuum|Vaccum|Vacume#One c, two u's.
Wednesday|Wensday|Wedensday#Think Wed-nes-day.
Queue|Que|Queu#q, then ue twice.
Gauge|Guage|Gage#a before u.
Liaise|Liase|Liasie#There is an i on both sides of the a.
Occasion|Occassion|Ocasion#Two c's, one s.
Argument|Arguement|Arguemant#The e in argue drops.
Acquire|Aquire|Acquier#There is a c before the q.
Amateur|Amature|Amatuer#It ends in -eur.
Cemetery|Cemetary|Cematery#All three vowels after c are e.
Colleague|Collegue|Coleague#Double l and -ague.
Conscience|Concience|Consience#con + science.
Existence|Existance|Existense#It ends in -ence.
Foreign|Foriegn|Forein#e before i, and a silent g.
Guarantee|Garantee|Guarentee#gua, then ran.
Harass|Harrass|Haras#One r, two s's.
Maintenance|Maintainance|Maintenence#Main-ten-ance.
`).map(([o,why])=>`Which is spelt correctly?|${o}#0#${why}`);
const MEAN=rows(`
brief|Concise|Lengthy|Vague|Ornate
careful with money|Frugal|Lavish|Careless|Generous
very tired|Exhausted|Elated|Alert|Serene
to make better|Improve|Impair|Impose|Imply
stubborn|Obstinate|Flexible|Timid|Humble
honest and direct|Candid|Sly|Coy|Evasive
to delay|Postpone|Hasten|Cancel|Arrange
very large|Immense|Minute|Modest|Narrow
happening every year|Annual|Daily|Ancient|Rare
to agree to something|Consent|Contest|Conceal|Consult
easily broken|Fragile|Sturdy|Supple|Dense
friendly and pleasant|Amiable|Aloof|Hostile|Sullen
to look at closely|Scrutinise|Glance|Ignore|Sketch
full of energy|Vigorous|Listless|Placid|Feeble
hard to understand|Obscure|Plain|Obvious|Simple
to make less severe|Alleviate|Aggravate|Elevate|Allocate
not able to be avoided|Inevitable|Optional|Unlikely|Invisible
showing great care|Meticulous|Sloppy|Hasty|Casual
to praise highly|Commend|Condemn|Command|Compare
a short stay|Sojourn|Voyage|Exile|Parade
willing to give|Generous|Stingy|Greedy|Wary
lasting a very short time|Fleeting|Enduring|Constant|Tardy
to say again|Reiterate|Retract|Refute|Restrain
open to more than one meaning|Ambiguous|Precise|Certain|Literal
calm and peaceful|Tranquil|Turbulent|Frantic|Rowdy
to gather together|Assemble|Scatter|Dismiss|Divide
extremely old|Ancient|Novel|Recent|Fresh
to give up a job|Resign|Recruit|Retain|Promote
eager to know things|Curious|Bored|Indifferent|Smug
able to be done|Feasible|Absurd|Futile|Remote
not often|Seldom|Often|Always|Daily
to make bigger|Enlarge|Reduce|Compress|Trim
a feeling of worry|Anxiety|Delight|Relief|Pride
to keep away from|Avoid|Invite|Pursue|Greet
very bright|Radiant|Dim|Murky|Drab
lacking experience|Naive|Seasoned|Expert|Shrewd
to put an end to|Abolish|Establish|Enforce|Extend
kind to those in need|Compassionate|Callous|Stern|Distant
plentiful|Abundant|Scarce|Sparse|Meagre
to make up your mind|Decide|Dither|Doubt|Delay
able to bend easily|Flexible|Rigid|Brittle|Solid
to show to be true|Verify|Deny|Guess|Dispute
a person new to something|Novice|Veteran|Mentor|Critic
sensible and careful|Prudent|Reckless|Rash|Giddy
to cause to happen|Provoke|Prevent|Protect|Prohibit
dull and repetitive|Monotonous|Thrilling|Varied|Vivid
`).map(([o])=>{const[m,...w]=o.split('|');return`Which word means ${m}?|${w.join('|')}#0#${w[0]} means ${m}.`});
const OPP=rows(`
scarce|Plentiful|Rare|Meagre|Thin
ancient|Modern|Old|Aged|Antique
expand|Shrink|Swell|Stretch|Grow
generous|Mean|Giving|Kind|Lavish
rigid|Flexible|Stiff|Firm|Hard
arrive|Depart|Reach|Land|Enter
accept|Refuse|Receive|Take|Agree
victory|Defeat|Triumph|Success|Win
shallow|Deep|Flat|Slight|Low
gradual|Sudden|Slow|Steady|Gentle
increase|Decrease|Rise|Boost|Gain
public|Private|Open|Common|Shared
brave|Timid|Bold|Daring|Heroic
permit|Forbid|Allow|Let|Grant
rough|Smooth|Coarse|Jagged|Uneven
praise|Criticise|Applaud|Admire|Flatter
temporary|Permanent|Passing|Brief|Interim
borrow|Lend|Owe|Take|Keep
maximum|Minimum|Most|Peak|Limit
ally|Enemy|Friend|Partner|Helper
humble|Arrogant|Modest|Meek|Shy
include|Exclude|Contain|Involve|Cover
fertile|Barren|Rich|Lush|Fruitful
optimist|Pessimist|Dreamer|Idealist|Believer
`).map(([o])=>{const[m,...w]=o.split('|');return`Which word is the opposite of ${m}?|${w.join('|')}#0#${w[0]} is the opposite of ${m}.`});
const GRAM=rows(`
They’re going to love it.|Their going to love it.#"They’re" is short for "they are".
The dog wagged its tail.|The dog wagged it’s tail.#"It’s" only ever means "it is" or "it has".
I could have gone.|I could of gone.#It is "could have". "Could of" is how it sounds.
Fewer people came.|Less people came.#Use "fewer" for things you can count.
She and I went home.|Her and me went home.#Try each alone: "she went", "I went".
Your jacket is here.|You’re jacket is here.#"You’re" means "you are".
The rain will affect the game.|The rain will effect the game.#"Affect" is the doing word. "Effect" is usually the result.
He is taller than me.|He is taller then me.#"Than" compares. "Then" is about time.
I saw it yesterday.|I seen it yesterday.#"Seen" needs "have" before it.
Each of the boys has a hat.|Each of the boys have a hat.#"Each" is one, so it takes "has".
Whose bag is this?|Who’s bag is this?#"Who’s" means "who is".
Lie down and rest.|Lay down and rest.#You lie down. You lay something else down.
There are two options.|There is two options.#Two options, so "are".
Between you and me, it was dull.|Between you and I, it was dull.#After "between", use "me".
The list of names is long.|The list of names are long.#The subject is "list", which is one thing.
I have gone there before.|I have went there before.#After "have", use "gone".
He did it himself.|He did it hisself.#The word is "himself".
We were late.|We was late.#"We" takes "were".
She doesn’t like it.|She don’t like it.#"She" takes "doesn’t".
The team lost its way.|The team lost it’s way.#"Its" shows belonging, with no apostrophe.
I paid too much.|I paid to much.#"Too" means more than enough.
Who did you give it to? Tell me.|Who did you gave it to? Tell me.#After "did", use "give".
The children’s toys are here.|The childrens’ toys are here.#"Children" is already plural, so add ’s.
Two weeks’ notice|Two week’s notice#The notice belongs to two weeks.
Please bring me that book.|Please bring me them book.#"That" for one thing.
Neither answer is right.|Neither answer are right.#"Neither" is one, so "is".
You did really well.|You did real good.#"Well" describes how you did it.
The dog, which was wet, shook.|The dog, which was wet shook.#An extra detail needs a comma on both sides.
Let’s eat, Grandma.|Lets eat, Grandma.#"Let’s" is short for "let us".
I would have called.|I would of called.#It is "would have".
He has broken the cup.|He has broke the cup.#After "has", use "broken".
She swam all morning.|She swum all morning.#"Swum" needs "has" or "had".
The news is good.|The news are good.#"News" is treated as one thing.
It was a unique idea.|It was a very unique idea.#Unique already means one of a kind.
The principal spoke to us.|The principle spoke to us.#A principal is a person. A principle is a rule.
We walked past the shop.|We walked passed the shop.#"Passed" is what you did. "Past" is where.
The weather was bad.|The whether was bad.#"Whether" means "if".
I need some advice.|I need some advise.#Advice is the thing, advise is the action.
Keep the dog on a loose lead.|Keep the dog on a lose lead.#"Lose" means to misplace.
That is all right.|That is alright right.#"All right" says it once.
`).map(([o,why])=>`Which is correct?|${o}#0#${why}`);
const CLEAR=rows(`
Because it rained, we left.|Due to the fact that it rained, we left.|It being the case of rain, we left.#"Because" does the work of five words.
We will meet at noon.|We will proceed to have a meeting at noon.|A meeting will be met at noon.#Use the doing word: "meet".
We are full now.|At this point in time, we are full.|We are currently at present full.#One word for time is enough.
Please reply by Friday.|It would be appreciated if a reply was made by Friday.|Replying, do it by Friday please if.#Ask directly.
She decided to go.|She made a decision to go.|A decision to go was made by her.#"Decided" beats "made a decision".
It happened because he left.|The reason why is because he left.|He left, which is the reason as to why.#"The reason why is because" says it three times.
The team won.|The team emerged as the victorious side.|Winning was what the team did do.#Say it straight.
If it rains, we will stay in.|In the event that it should rain, we will stay in.|Should rain occur, staying in shall be done.#"If" is all you need.
We can help.|We are in a position to be able to help.|Help is something we have the ability for.#"Can" says it.
The shop is closed.|The shop is in a state of being closed.|Closure of the shop is currently a thing.#"Is closed" is enough.
I will check the figures.|I will conduct a check of the figures.|Checking of figures will be undertaken by me.#Use "check" as the doing word.
The road is blocked.|The road is blocked and obstructed.|There is a blockage which is blocking the road.#Do not say the same thing twice.
Most people agree.|The majority of the people are in agreement.|Agreement is had by most of the people.#"Most people agree" is shorter and clear.
He often runs.|He is often in the habit of running.|Running is a thing he often engages in.#"Often runs" covers it.
Please return the form.|Please return back the completed form to us again.|The form should be returned back by you.#"Return" already means give back.
The plan failed.|The plan did not succeed in being successful.|Failure was experienced by the plan.#One verb: "failed".
She can sing.|She has the ability to sing.|Singing is within her capability set.#"Can" replaces "has the ability to".
We talked about costs.|We had a discussion on the subject of costs.|Costs were a topic of discussion that was had.#"Talked about" is direct.
The dog bit the man.|The man was the one who got bitten by the dog.|There was a biting of the man by the dog.#Put who did it first.
I left early to catch the bus.|In order for the purpose of catching the bus, I left early.|The bus being caught was why early I left.#"To" is enough.
This model is cheaper.|This model is more cheaper in price.|Price-wise, this model is of a cheaper nature.#"Cheaper" already compares price.
Water boils at 100°C.|The boiling of water happens at the temperature of 100°C.|At 100°C is when water does its boiling.#Use the verb "boils".
They arrived together.|They arrived together with each other.|Together, the two of them both arrived.#"Together" says it.
Sam fixed the tap.|The tap underwent fixing by Sam.|It was Sam by whom the tap was fixed.#Name who did it, then what they did.
The meeting was short.|The meeting was short in length of time.|Shortness was a quality of the meeting.#"Short" is enough.
Turn off the lights when you leave.|When leaving, it is requested that lights be off.|Lights, upon your leaving, off they go.#Give the instruction plainly.
We need more chairs.|There exists a need for additional chairs.|Chairs are something more of which we need.#"We need" is direct.
The results surprised us.|The results came as a surprise to all of us here.|Surprise was what the results gave to us.#"Surprised" is the verb to use.
`).map(([o,why])=>`Which is clearest?|${o}#0#${why}`);
const SHARP=[...SPELL,...MEAN,...OPP,...GRAM,...CLEAR];
