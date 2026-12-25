import type { Word } from "../engine/round.ts";
// category|level (e, m, h)|hint|words
const RAW = `anime|e|Anime character|Naruto,Goku,Luffy,Pikachu,Doraemon,Shinchan,Sasuke,Vegeta,Nobita,Zoro,Sakura,Kakashi,Tanjiro,Nezuko,Ash Ketchum,Gohan,Sanji,Nami
anime|m|Anime series|Bleach,Death Note,One Piece,Demon Slayer,Haikyu,Attack on Titan,My Hero Academia,Jujutsu Kaisen,Dragon Ball,Hunter x Hunter,Fairy Tail,Black Clover,One Punch Man,Tokyo Ghoul,Blue Lock,Spy x Family,Chainsaw Man
anime|h|Anime and manga figure|Itachi,Levi,Gojo,Sukuna,Madara,Aizen,Hisoka,Killua,Saitama,Eren Yeager,Mikasa,Light Yagami,Edward Elric,Todoroki,Makima,Frieren,Guts
superheroes|e|Comic hero|Batman,Superman,Spider-Man,Iron Man,Hulk,Thor,Flash,Aquaman,Wonder Woman,Captain America,Black Panther,Ant-Man,Wolverine,Deadpool,Robin,Shazam,Cyborg,Hawkeye
superheroes|m|Comic villain|Joker,Thanos,Loki,Venom,Magneto,Ultron,Bane,Riddler,Penguin,Catwoman,Lex Luthor,Green Goblin,Doctor Octopus,Red Skull,Darkseid,Harley Quinn,Two-Face
superheroes|h|Something from comics|Batmobile,Mjolnir,Kryptonite,Vibranium,Wakanda,Gotham,Metropolis,Asgard,Infinity Gauntlet,Arc Reactor,Web Shooter,Batarang,Daily Planet,Lasso of Truth,Adamantium,Avengers Tower,Arkham
indian-culture|e|Festival or celebration|Diwali,Holi,Navratri,Onam,Pongal,Eid,Dussehra,Raksha Bandhan,Janmashtami,Ganesh Chaturthi,Lohri,Baisakhi,Uttarayan,Christmas,Durga Puja,Karva Chauth,Gurpurab,Independence Day
indian-culture|m|Traditional item|Saree,Rangoli,Diya,Turban,Mehndi,Bindi,Kurta,Dhoti,Bangles,Tilak,Sherwani,Lehenga,Jhula,Charpai,Kalash,Toran,Mangalsutra
indian-culture|h|Indian art or custom|Bharatanatyam,Kathak,Garba,Bhangra,Kathakali,Warli,Madhubani,Yoga,Ayurveda,Namaste,Aarti,Kumbh Mela,Panchayat,Gurukul,Kalaripayattu,Phulkari,Bandhani
games|e|Video game|Minecraft,Tetris,Valorant,Roblox,Fortnite,Mario,Sonic,Pac-Man,PUBG,Free Fire,Subway Surfers,Candy Crush,Temple Run,Angry Birds,Among Us,Ludo King,Clash of Clans,Pokemon
games|m|Popular title|Grand Theft Auto,Call of Duty,Counter-Strike,League of Legends,Dota,Overwatch,God of War,The Witcher,Skyrim,Halo,Zelda,Tekken,Mortal Kombat,Street Fighter,Forza,Rocket League,Apex Legends
games|h|Gaming world or term|Creeper,Kratos,Master Chief,Lara Croft,Geralt,Respawn,Loot Box,Speedrun,Boss Fight,Checkpoint,Side Quest,Power-Up,Joystick,Steam,Easter Egg,Noob,Lag
sports|e|Sport|Cricket,Football,Kabaddi,Tennis,Hockey,Chess,Badminton,Basketball,Volleyball,Boxing,Golf,Swimming,Cycling,Wrestling,Kho Kho,Table Tennis,Baseball,Rugby
sports|m|Sports equipment|Racket,Shuttlecock,Helmet,Gloves,Stumps,Puck,Goalpost,Net,Whistle,Trophy,Medal,Skateboard,Surfboard,Dumbbell,Javelin,Bow and Arrow,Cue Stick
sports|h|Sports event or term|Olympics,Marathon,Penalty,Offside,Hat Trick,Knockout,Deuce,Checkmate,Slam Dunk,Photo Finish,Relay,Fencing,Archery,Polo,Squash,Triathlon,Pole Vault
movies|e|Film or show|Sholay,Titanic,Lagaan,Friends,Avatar,Inception,Dangal,Jurassic Park,The Lion King,Frozen,Harry Potter,Baahubali,3 Idiots,Stranger Things,Mr Bean,Tom and Jerry,Shrek,Jawan
movies|m|Well-known screen title|Interstellar,Joker Movie,The Matrix,Gladiator,Breaking Bad,Money Heist,Squid Game,Sherlock,Wednesday,The Office,Mirzapur,Sacred Games,Drishyam,Andhadhun,RRR,KGF,Pushpa
movies|h|Filmmaking word|Director,Trailer,Sequel,Stuntman,Green Screen,Voiceover,Flashback,Cameo,Climax,Script,Box Office,Premiere,Subtitles,Makeup Artist,Clapperboard,Villain,Interval
food|e|Something you eat|Pizza,Samosa,Dosa,Biryani,Jalebi,Burger,Idli,Paneer,Noodles,Pasta,Ice Cream,Chocolate,Mango,Banana,Cake,Sandwich,Pani Puri,Roti
food|m|Dish or drink|Dhokla,Thepla,Undhiyu,Khichdi,Momos,Sushi,Taco,Lassi,Chai,Coffee,Lemonade,Gulab Jamun,Rasgulla,Poha,Upma,Vada Pav,Chole Bhature
food|h|Kitchen ingredient|Saffron,Cardamom,Turmeric,Cumin,Asafoetida,Tamarind,Jaggery,Ghee,Clove,Cinnamon,Fenugreek,Coriander,Vinegar,Yeast,Mustard Seed,Kokum,Nutmeg
animals|e|Familiar creature|Tiger,Elephant,Lion,Dog,Cat,Cow,Horse,Monkey,Rabbit,Peacock,Parrot,Snake,Frog,Goat,Camel,Bear,Deer,Duck
animals|m|Wild creature|Giraffe,Panda,Kangaroo,Wolf,Zebra,Penguin Bird,Crocodile,Dolphin,Shark,Octopus,Owl,Eagle,Cheetah,Rhino,Hippo,Gorilla,Koala
animals|h|Unusual creature|Platypus,Chameleon,Axolotl,Pangolin,Armadillo,Narwhal,Meerkat,Sloth,Lemur,Okapi,Seahorse,Jellyfish,Hedgehog,Porcupine,Walrus,Manta Ray,Komodo Dragon
places|e|Well-known country or city|India,Japan,Paris,Egypt,Goa,London,China,Brazil,Canada,Australia,Dubai,Mumbai,Delhi,New York,Italy,Russia,Nepal,Kashmir
places|m|Famous landmark|Taj Mahal,Eiffel Tower,Great Wall,Pyramids,Red Fort,Gateway of India,Big Ben,Colosseum,Statue of Liberty,Niagara Falls,Mount Everest,Qutub Minar,Golden Temple,Hawa Mahal,Burj Khalifa,Sahara,Amazon Rainforest
places|h|Spot on the map|Iceland,Peru,Kenya,Norway,Bhutan,Morocco,Vietnam,Argentina,Machu Picchu,Petra,Santorini,Ladakh,Rann of Kutch,Antarctica,Madagascar,Mongolia,Maldives
technology|e|Device you use|Laptop,Smartphone,Printer,Camera,Television,Keyboard,Mouse,Headphones,Charger,Tablet,Speaker,Smartwatch,Calculator,Remote,Microphone,Projector,Webcam,Power Bank
technology|m|Tech product or service|Router,Drone,WiFi,Bluetooth,Email,Browser,Password,Emoji,Selfie,Podcast,Search Engine,Cloud Storage,QR Code,Satellite,Robot,GPS,Pen Drive
technology|h|Computing idea|Algorithm,Firewall,Encryption,Compiler,Database,Server,Pixel,Cache,Blockchain,Operating System,Bandwidth,Malware,Cookie File,Processor,Motherboard,Open Source,Virtual Reality
music|e|Musical instrument|Guitar,Tabla,Flute,Piano,Violin,Drums,Harmonium,Sitar,Trumpet,Dhol,Saxophone,Keyboard Synth,Ukulele,Harp,Cymbals,Banjo,Veena,Shehnai
music|m|Singer or performer|Arijit Singh,Lata Mangeshkar,Kishore Kumar,Shreya Ghoshal,AR Rahman,Michael Jackson,Taylor Swift,Ed Sheeran,Justin Bieber,Shakira,Sonu Nigam,Neha Kakkar,Badshah,BTS,Adele,Eminem,Diljit Dosanjh
music|h|Musical idea|Chorus,Melody,Rhythm,Lullaby,Orchestra,Opera,Karaoke,Remix,Album,Concert,Raga,Qawwali,Ghazal,Beatbox,Tempo,Duet,Encore
mythology|e|Mythological figure|Hanuman,Krishna,Rama,Shiva,Ganesha,Arjuna,Ravana,Sita,Durga,Zeus,Thor God,Hercules,Medusa,Bhima,Lakshmi,Vishnu,Saraswati,Karna
mythology|m|Legendary being or god|Odin,Anubis,Poseidon,Hades,Athena,Apollo,Ra,Loki God,Phoenix,Dragon,Unicorn,Mermaid,Minotaur,Pegasus,Garuda,Sheshnag,Kumbhakarna
mythology|h|Legendary object or place|Sudarshan Chakra,Trishul,Sanjeevani,Pushpak Vimana,Gandiva,Lanka,Kurukshetra,Vaikuntha,Olympus,Valhalla,Excalibur,Trojan Horse,Pandora Box,Amrit,Atlantis,Labyrinth,Golden Fleece
famous|e|Famous person|Mahatma Gandhi,Albert Einstein,APJ Abdul Kalam,Narendra Modi,Elon Musk,Bill Gates,Steve Jobs,Sachin Tendulkar,Amitabh Bachchan,Charlie Chaplin,Mother Teresa,Barack Obama,Lionel Messi,Cristiano Ronaldo,Walt Disney,Bhagat Singh,MrBeast,Jackie Chan
famous|m|Leader or achiever|Nelson Mandela,Abraham Lincoln,Swami Vivekananda,Sardar Patel,Jawaharlal Nehru,Isaac Newton,Marie Curie,Ratan Tata,Mukesh Ambani,Kalpana Chawla,Neil Armstrong,Mary Kom,Sundar Pichai,Mark Zuckerberg,Indira Gandhi,Leonardo da Vinci,Subhas Bose
famous|h|Historic personality|Nikola Tesla,Charles Darwin,William Shakespeare,Rabindranath Tagore,CV Raman,Homi Bhabha,Vikram Sarabhai,Chanakya,Aryabhata,Florence Nightingale,Amelia Earhart,Pablo Picasso,Mozart,Galileo,Srinivasa Ramanujan,Socrates,Helen Keller
vehicles|e|Common vehicle|Car,Bike,Bus,Truck,Scooter,Bicycle,Auto Rickshaw,Taxi,Ambulance,Tractor,Jeep,Van,Fire Engine,Police Car,Race Car,Limousine,Bulldozer,Moped
vehicles|m|Car or bike name|Royal Enfield,Harley-Davidson,Ferrari,Lamborghini,BMW,Mercedes,Audi,Thar,Nano,Swift,Activa,Splendor,Pulsar,Ducati,Porsche,Bugatti,Rolls-Royce
vehicles|h|Vehicle part or feature|Engine,Clutch,Gearbox,Airbag,Exhaust,Radiator,Spark Plug,Steering Wheel,Windshield,Odometer,Sunroof,Turbocharger,Brake Pad,Headlight,Kickstand,Dashboard,Spoiler
science|e|Science thing|Sun,Moon,Magnet,Water,Oxygen,Planet,Star,Rainbow,Volcano,Skeleton,Heart,Brain,Battery,Thermometer,Telescope,Rocket,Fossil,Ice
science|m|Science concept|Gravity,Electricity,Friction,Evaporation,Photosynthesis,Atom,Cell,DNA,Vaccine,Eclipse,Earthquake,Sound Wave,Microscope,Acid,Vacuum,Bacteria,Virus
science|h|Advanced science term|Black Hole,Quantum,Relativity,Enzyme,Isotope,Osmosis,Neutron,Chromosome,Catalyst,Nebula,Supernova,Plasma,Entropy,Refraction,Momentum,Mitochondria,Half-Life
history|e|Thing from the past|King,Queen,Castle,Sword,Shield,Fort,Palace,Crown,War,Museum,Treasure,Mummy,Chariot,Armour,Cannon,Coin,Map,Pirate
history|m|Historic ruler or people|Ashoka,Akbar,Shivaji,Maharana Pratap,Rani Lakshmibai,Tipu Sultan,Shah Jahan,Aurangzeb,Chandragupta,Alexander,Julius Caesar,Napoleon,Cleopatra,Genghis Khan,Vikings,Samurai,Gladiators
history|h|Historic event or era|Dandi March,Quit India,Partition,French Revolution,Cold War,Renaissance,Stone Age,Industrial Revolution,Indus Valley,Mughal Empire,Roman Empire,World War,Moon Landing,Silk Road,Gupta Period,Ice Age,Green Revolution
brands|e|Household brand|Amul,Parle,Nike,Adidas,Apple,Samsung,Google,Coca-Cola,Pepsi,Maggi,Cadbury,McDonalds,KFC,Colgate,Tata,Bata,Lego,Netflix
brands|m|Popular company|Amazon,Flipkart,Zomato,Swiggy,Ola,Uber,Jio,Airtel,Puma,Reebok,Sony,Dell,Intel,Starbucks,Dominos,Reliance,Paytm
brands|h|Specialised brand|Rolex,Gucci,Zara,IKEA,Nescafe,Britannia,Haldiram,Asian Paints,Fevicol,Boroline,Godrej,Titan,Nvidia,Canon,Michelin,Red Bull,Lenskart
bollywood|e|Film star|Shah Rukh Khan,Salman Khan,Aamir Khan,Akshay Kumar,Hrithik Roshan,Deepika Padukone,Alia Bhatt,Katrina Kaif,Priyanka Chopra,Ranbir Kapoor,Ranveer Singh,Kareena Kapoor,Ajay Devgn,Kajol,Madhuri Dixit,Shraddha Kapoor,Varun Dhawan,Govinda
bollywood|m|Hindi film|DDLJ,Zindagi Na Milegi,Hera Pheri,Munna Bhai,Golmaal,Dhoom,Krrish,Chennai Express,Barfi,Queen Film,Gully Boy,PK,Swades,Don,Stree,Pathaan,Dil Chahta Hai
bollywood|h|Iconic film character|Gabbar,Mogambo,Circuit,Babu Rao,Geet,Bunny,Chulbul Pandey,Rancho,Poo,Crime Master Gogo,Basanti,Jai and Veeru,Rahul,Simran,Kabir Singh,Teja,Shakaal
cricket|e|Cricket basic|Bat,Ball,Wicket,Pitch,Umpire,Bowler,Batsman,Century,Sixer,Four,Catch,Run Out,Boundary,Captain,Wicketkeeper,Pads,Toss,Over
cricket|m|Cricketer|MS Dhoni,Virat Kohli,Rohit Sharma,Kapil Dev,Sunil Gavaskar,Rahul Dravid,Sourav Ganguly,Jasprit Bumrah,Hardik Pandya,Ravindra Jadeja,Yuvraj Singh,AB de Villiers,Chris Gayle,Shane Warne,Smriti Mandhana,Mithali Raj,Brian Lara
cricket|h|Cricket term|Googly,Yorker,Bouncer,Doosra,LBW,No Ball,Wide,Maiden Over,Powerplay,Super Over,Sweep Shot,Helicopter Shot,Silly Point,Night Watchman,Duck Out,Free Hit,Reverse Swing
football|e|Football basic|Goal,Goalkeeper,Referee,Striker,Defender,Midfielder,Red Card,Yellow Card,Corner Kick,Free Kick,Header,Stadium,Jersey,Boots,Coach,Kickoff,Substitute,Dribble
football|m|Footballer|Messi,Ronaldo,Neymar,Mbappe,Haaland,Pele,Maradona,Sunil Chhetri,Zidane,Beckham,Ronaldinho,Salah,Modric,Lewandowski,Benzema,Kane,Iniesta
football|h|Club or competition|Real Madrid,Barcelona,Manchester United,Liverpool,Chelsea,Arsenal,Bayern Munich,Juventus,Paris Saint-Germain,Manchester City,Inter Milan,Champions League,World Cup,Premier League,La Liga,Golden Boot,Ballon d'Or`;

const LEVELS = { e: "easy", m: "medium", h: "hard" } as const;
export const WORDS: Word[] = RAW.split("\n").flatMap(line => {
  const [categoryId, level, hint, list] = line.split("|");
  return list.split(",").map(word => ({
    id: `${categoryId}:${word}`, word, categoryId, hint, difficulty: LEVELS[level as keyof typeof LEVELS]
  }));
});
