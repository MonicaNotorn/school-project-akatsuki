/* =========================================================
   data.js — كل البيانات والأدوات المشتركة (Shared data + helpers)
   ========================================================= */
'use strict';
const App = { lang: 'ar', sel: -1, spd: 1, paused: false, page: 0 };
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const L = s => s.split('|')[App.lang === 'ar' ? 0 : 1];
const N = x => x.toLocaleString('en-US');
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {
  get(k, d) { try { const v = localStorage.getItem('madar_' + k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
  set(k, v) { try { localStorage.setItem('madar_' + k, JSON.stringify(v)); } catch (_) { } }
};

/* ---------- الكواكب | Planets ---------- */
const P = [
  { k: 'mercury', n: 'عطارد|Mercury', c: ['#e2d9cf', '#6f665b'], r: 4, sp: 4.15, d: 4879, dist: 57.9, yr: 88, day: 1407.6, mo: '0', g: .38, t: 167, s: 'من شروق الشمس إلى شروقها التالي يمر نحو 176 يومًا أرضيًا، أي ضعف سنته.|Sunrise to sunrise takes about 176 Earth days, twice its year.' },
  { k: 'venus', n: 'الزهرة|Venus', c: ['#fff0c2', '#b8822f'], r: 6.5, sp: 1.62, d: 12104, dist: 108.2, yr: 225, day: 5832.5, mo: '0', g: .91, t: 464, s: 'تدور عكس اتجاه معظم الكواكب، ويومها أطول من سنتها.|It spins backward compared with most planets, and its day is longer than its year.' },
  { k: 'earth', n: 'الأرض|Earth', c: ['#8fd3ff', '#1b5fb4'], r: 6.5, sp: 1, d: 12742, dist: 149.6, yr: 365.25, day: 23.9, mo: '1', g: 1, t: 15, s: 'نحو 71% من سطحها مغطى بالماء، وهي الكوكب الوحيد المعروف بوجود حياة عليه.|About 71% of its surface is water, and it is the only world known to host life.' },
  { k: 'mars', n: 'المريخ|Mars', c: ['#ffa07a', '#a63d1c'], r: 5, sp: .53, d: 6779, dist: 227.9, yr: 687, day: 24.6, mo: '2', g: .38, t: -65, m: [[2.4, 3.2, .9], [3.3, 2, .9]], s: 'فيه بركان أوليمبوس مونس، أعلى بركان معروف في المجموعة الشمسية بارتفاع نحو 22 كم.|It hosts Olympus Mons, the tallest known volcano in the solar system at about 22 km.' },
  { k: 'jupiter', n: 'المشتري|Jupiter', c: ['#f3d9b5', '#b47a46'], r: 13, sp: .084, d: 139820, dist: 778.5, yr: 4333, day: 9.9, mo: '90+', g: 2.53, t: -110, m: [[1.7, 3, 1.3], [2.1, 2.1, 1.3], [2.6, 1.4, 1.7], [3.1, .9, 1.5]], s: 'بقعته الحمراء عاصفة أوسع من الأرض مستمرة منذ قرون.|Its Great Red Spot is a storm wider than Earth that has raged for centuries.' },
  { k: 'saturn', n: 'زحل|Saturn', c: ['#fbe7b0', '#c8a15a'], r: 11, sp: .034, ring: 1, d: 116460, dist: 1430, yr: 10759, day: 10.7, mo: '270+', g: 1.07, t: -140, m: [[3.2, 1.1, 1.6]], s: 'كثافته أقل من كثافة الماء، وحلقاته من جليد وصخور.|It is less dense than water, and its rings are made of ice and rock.' },
  { k: 'uranus', n: 'أورانوس|Uranus', c: ['#c8f5f7', '#4ab3bd'], r: 8, sp: .012, d: 50724, dist: 2870, yr: 30687, day: 17.2, mo: '28', g: .89, t: -195, s: 'محوره مائل نحو 98 درجة، فيدور وكأنه يتدحرج على جنبه.|Its axis is tilted about 98°, so it rolls around the Sun on its side.' },
  { k: 'neptune', n: 'نبتون|Neptune', c: ['#8fa8ff', '#2a3fb8'], r: 8, sp: .006, d: 49244, dist: 4500, yr: 60190, day: 16.1, mo: '16', g: 1.14, t: -200, s: 'تصل رياحه إلى نحو 2000 كم/س، من الأسرع في المجموعة الشمسية.|Its winds reach about 2,000 km/h, among the fastest in the solar system.' }
];
const S2 = ['لا يملك غلافًا جويًا يُذكر، فتتراوح حرارته بين نحو 430°م نهارًا و−180°م ليلًا.|It has almost no atmosphere, so it swings from about 430°C by day to −180°C at night.', 'أسخن الكواكب بسبب غلافه الكثيف من ثاني أكسيد الكربون رغم أنه ليس الأقرب للشمس.|It is the hottest planet thanks to its thick CO₂ air, though it is not the closest to the Sun.', 'القمر يسبب المد والجزر ويساعد على استقرار ميل محور الأرض.|The Moon causes tides and helps stabilize Earth’s tilt.', 'يومه قريب من يومنا وله قمران صغيران: فوبوس وديموس.|Its day is close to ours and it has two small moons, Phobos and Deimos.', 'كتلته نحو مرتين ونصف قدر كتل بقية الكواكب مجتمعة.|Its mass is about 2.5 times that of all the other planets combined.', 'حلقاته رقيقة جدًا، سمكها غالبًا عشرات الأمتار رغم اتساعها لمئات آلاف الكيلومترات.|Its rings are very thin, often tens of metres thick, yet span hundreds of thousands of km.', 'من أبرد الكواكب إذ تصل حرارة غلافه إلى نحو −224°م.|It is among the coldest worlds, with air temperatures down to about −224°C.', 'اكتُشف عام 1846 بالحسابات الرياضية قبل رؤيته بالتلسكوب.|Found in 1846: math predicted it before a telescope saw it.'];
/* معلومات إضافية لكل كوكب (3 لكل كوكب) */
const PX = [
  ['أصغر كواكب المجموعة الشمسية، وأكبر قليلًا من قمرنا.|The smallest planet, only a little bigger than our Moon.', 'سنته 88 يومًا أرضيًا فقط، فهو أسرع الكواكب دورانًا حول الشمس.|Its year is only 88 Earth days, the fastest orbit of any planet.', 'ليس له أقمار ولا حلقات.|It has no moons and no rings.'],
  ['ضغطه الجوي على السطح نحو 90 ضعف ضغط الأرض.|Its surface air pressure is about 90 times Earth’s.', 'هو ألمع جرم في سماء الليل بعد القمر.|It is the brightest object in the night sky after the Moon.', 'تحتوي سحبه على قطرات من حمض الكبريتيك.|Its clouds contain droplets of sulfuric acid.'],
  ['عمرها نحو 4.5 مليار سنة.|It is about 4.5 billion years old.', 'غلافها الجوي نحو 78% نيتروجين و21% أكسجين.|Its air is about 78% nitrogen and 21% oxygen.', 'لبّها الخارجي سائل ويولّد مجالًا مغناطيسيًا يحمينا من الرياح الشمسية.|Its liquid outer core generates a magnetic field that shields us from the solar wind.'],
  ['لونه الأحمر سببه أكسيد الحديد (الصدأ) في تربته.|Its red colour comes from iron oxide (rust) in the soil.', 'فيه وادي مارينيريس بطول نحو 4000 كم، أكبر بكثير من جراند كانيون.|Valles Marineris stretches about 4,000 km, far larger than the Grand Canyon.', 'تُظهر الصور أن الماء السائل جرى على سطحه قديمًا.|Evidence shows liquid water once flowed on its surface.'],
  ['له أكثر من 90 قمرًا معروفًا.|It has more than 90 known moons.', 'اكتشف جاليليو أقماره الأربعة الكبرى عام 1610: آيو وأوروبا وجانيميد وكاليستو.|Galileo found its four big moons in 1610: Io, Europa, Ganymede and Callisto.', 'يتسع داخله أكثر من ألف كوكب بحجم الأرض.|More than a thousand Earths would fit inside it.'],
  ['أكبر أقماره تيتان له غلاف جوي كثيف وبحيرات من الميثان.|Its largest moon Titan has a thick atmosphere and methane lakes.', 'تصل رياحه إلى نحو 1800 كم/س.|Its winds reach about 1,800 km/h.', 'سنته الواحدة تعادل نحو 29 سنة أرضية.|One Saturn year equals about 29 Earth years.'],
  ['كان أول كوكب يُكتشف بالتلسكوب، على يد ويليام هيرشل عام 1781.|It was the first planet found with a telescope, by William Herschel in 1781.', 'له 13 حلقة خافتة معروفة.|It has 13 known faint rings.', 'أقماره سُمّيت بأسماء شخصيات من مسرحيات شكسبير وأعمال بوب.|Its moons are named after characters from Shakespeare and Pope.'],
  ['زارته مركبة واحدة فقط هي فويجر 2 عام 1989.|Only one spacecraft, Voyager 2, has visited it, in 1989.', 'أكبر أقماره ترايتون يدور عكس اتجاه دوران الكوكب.|Its biggest moon Triton orbits against the planet’s spin.', 'لونه الأزرق مصدره غاز الميثان في غلافه الجوي.|Its blue colour comes from methane in its atmosphere.']
];
const SUN = {
  facts: [['القطر|Diameter', '1,391,000 كم|1,391,000 km'], ['حرارة السطح|Surface', '5,500°C'], ['حرارة اللب|Core', '15,000,000°C'], ['العمر|Age', '4.6 مليار سنة|4.6 billion years'], ['الكتلة|Mass', '99.8%']],
  x: ['تندمج فيها نحو 600 مليون طن من الهيدروجين كل ثانية.|It fuses about 600 million tonnes of hydrogen every second.', 'قطرها يعادل نحو 109 أضعاف قطر الأرض.|Its width is about 109 times Earth’s.', 'ستظل تضيء نحو 5 مليارات سنة أخرى.|It will keep shining for about 5 billion more years.']
};

/* ---------- محطات الفضاء | Timeline (year, title, text, type: h=مأهولة p=مسابير t=تلسكوبات ومحطات وتقنيات) ---------- */
const EV = [
  ['1957', 'سبوتنيك 1|Sputnik 1', 'أطلق الاتحاد السوفيتي أول قمر صناعي في العالم في 4 أكتوبر 1957.|The Soviet Union launched the first artificial satellite on 4 October 1957.', 'p'],
  ['1959', 'لونا 2|Luna 2', 'في سبتمبر 1959 أصبحت أول مركبة تصل إلى سطح القمر (بالاصطدام به).|In September 1959 it became the first spacecraft to reach the Moon’s surface (by impact).', 'p'],
  ['1961', 'يوري جاجارين|Yuri Gagarin', 'في 12 أبريل 1961 أصبح أول إنسان يدور حول الأرض في رحلة استغرقت نحو 108 دقائق.|On 12 April 1961 he became the first human to orbit Earth, in a flight of about 108 minutes.', 'h'],
  ['1963', 'فالنتينا تيريشكوفا|Valentina Tereshkova', 'في يونيو 1963 أصبحت أول امرأة تسافر إلى الفضاء على متن فوستوك 6.|In June 1963 she became the first woman in space aboard Vostok 6.', 'h'],
  ['1965', 'أول سير في الفضاء|First Spacewalk', 'في 18 مارس 1965 خرج أليكسي ليونوف من مركبته وسار في الفضاء نحو 12 دقيقة.|On 18 March 1965 Alexei Leonov left his craft and floated in open space for about 12 minutes.', 'h'],
  ['1969', 'أبولو 11|Apollo 11', 'في 20 يوليو 1969 مشى نيل أرمسترونج وباز ألدرين على سطح القمر.|On 20 July 1969 Neil Armstrong and Buzz Aldrin walked on the Moon.', 'h'],
  ['1971', 'ساليوت 1|Salyut 1', 'في أبريل 1971 أُطلقت أول محطة فضائية في التاريخ.|In April 1971 the first space station in history was launched.', 't'],
  ['1972', 'أبولو 17|Apollo 17', 'في ديسمبر 1972 كانت آخر رحلة أبولو إلى القمر، ومشى فيها يوجين سيرنان وهاريسون شميت.|In December 1972 came the last Apollo trip to the Moon, with Eugene Cernan and Harrison Schmitt walking on it.', 'h'],
  ['1977', 'فويجر 1|Voyager 1', 'انطلق في سبتمبر 1977، ودخل الفضاء بين النجمي عام 2012، وهو أبعد جسم صنعه الإنسان.|Launched in September 1977, it entered interstellar space in 2012 and is the farthest human-made object.', 'p'],
  ['1981', 'مكوك الفضاء كولومبيا|Space Shuttle Columbia', 'في أبريل 1981 انطلقت أولى رحلات برنامج المكوك، أول مركبة مدارية يُعاد استخدامها.|In April 1981 the Shuttle program’s first flight launched, the first reusable orbital spacecraft.', 'h'],
  ['1986', 'محطة مير|Mir Station', 'في فبراير 1986 أُطلقت الوحدة الأساسية لمحطة مير السوفيتية، وظلت تدور حتى عام 2001.|In February 1986 the core module of the Soviet station Mir launched; it orbited until 2001.', 't'],
  ['1990', 'تلسكوب هابل|Hubble Telescope', 'أُطلق في أبريل 1990 ويلتقط صورًا مذهلة للمجرات من مداره حول الأرض.|Launched in April 1990, it captures stunning images of galaxies from orbit around Earth.', 't'],
  ['1997', 'سوجورنر على المريخ|Sojourner on Mars', 'في يوليو 1997 هبطت باثفايندر وأخرجت أول مركبة جوالة تعمل على المريخ.|In July 1997 Pathfinder landed and deployed the first rover to operate on Mars.', 'p'],
  ['1998', 'محطة الفضاء الدولية|International Space Station', 'بدأ تركيبها بالوحدة الأولى عام 1998، ويعيش فيها رواد فضاء بشكل مستمر منذ عام 2000.|Assembly began in 1998, and astronauts have lived aboard continuously since 2000.', 't'],
  ['2005', 'هويجنز على تيتان|Huygens on Titan', 'في يناير 2005 هبط المسبار هويجنز على تيتان، قمر زحل، وأرسل صورًا لسطحه.|In January 2005 the Huygens probe landed on Saturn’s moon Titan and sent back images of its surface.', 'p'],
  ['2012', 'مسبار كيريوسيتي|Curiosity Rover', 'هبط على المريخ في أغسطس 2012 ليبحث في فوهة جيل عن علامات حياة قديمة.|It landed on Mars in August 2012 to search Gale Crater for signs of ancient habitability.', 'p'],
  ['2015', 'نيو هورايزنز وبلوتو|New Horizons at Pluto', 'في يوليو 2015 حلّق المسبار بجوار بلوتو وأرسل أول صور قريبة لسطحه.|In July 2015 the probe flew past Pluto and sent the first close-up images.', 'p'],
  ['2015', 'هبوط فالكون 9|Falcon 9 Landing', 'في ديسمبر 2015 هبطت المرحلة الأولى لصاروخ فالكون 9 عموديًا، أول هبوط من نوعه لصاروخ مداري.|In December 2015 a Falcon 9 first stage landed upright, the first such landing for an orbital rocket.', 't'],
  ['2019', 'أول صورة لثقب أسود|First Black Hole Image', 'في أبريل 2019 نشر تلسكوب أفق الحدث صورة ظل الثقب الأسود في مجرة M87.|In April 2019 the Event Horizon Telescope released the shadow of the black hole in galaxy M87.', 't'],
  ['2020', 'كرو دراجون|Crew Dragon', 'في مايو 2020 نقلت كبسولة كرو دراجون رائدين إلى المحطة الدولية، أول رحلة مأهولة لشركة خاصة.|In May 2020 Crew Dragon carried two astronauts to the ISS, the first crewed flight by a private company.', 'h'],
  ['2021', 'تلسكوب جيمس ويب|James Webb Telescope', 'أُطلق في 25 ديسمبر 2021 ويرصد الكون بالأشعة تحت الحمراء ليرى أقدم المجرات.|Launched on 25 December 2021, it observes in infrared to see the earliest galaxies.', 't'],
  ['2021', 'إنجينيوتي على المريخ|Ingenuity on Mars', 'في أبريل 2021 قامت المروحية الصغيرة بأول رحلة مدعومة بمحرك على كوكب آخر.|In April 2021 the small helicopter made the first powered flight on another planet.', 'p'],
  ['2022', 'أرتميس 1|Artemis I', 'رحلة غير مأهولة لكبسولة أوريون حول القمر في نوفمبر وديسمبر 2022 تمهيدًا لعودة البشر.|An uncrewed Orion capsule flew around the Moon in Nov–Dec 2022, paving the way for humans to return.', 'p'],
  ['2023', 'تشاندرايان 3|Chandrayaan-3', 'في أغسطس 2023 هبطت المركبة الهندية قرب القطب الجنوبي للقمر.|In August 2023 India’s lander touched down near the Moon’s south pole.', 'p'],
  ['1977', 'فويجر 1 و2|Voyagers 1 & 2', 'أُطلق المسباران عام 1977 لدراسة الكواكب الخارجية، وفويجر 1 الآن في الفضاء بين النجوم.|Launched in 1977 to study the outer planets; Voyager 1 is now in interstellar space.', 'p']
];
EV.sort((a, b) => a[0] - b[0]);
const EVT = [['all', '🌟 الكل|🌟 All'], ['h', '👨‍🚀 رحلات مأهولة|👨‍🚀 Crewed'], ['p', '🤖 مسابير ومركبات|🤖 Probes'], ['t', '🔭 تلسكوبات ومحطات وتقنيات|🔭 Telescopes & Tech']];

/* ---------- هل تعلم؟ | Did you know ---------- */
const FC = [
  'ضوء الشمس يحتاج نحو 8 دقائق و20 ثانية ليصل إلى الأرض.|Sunlight takes about 8 minutes 20 seconds to reach Earth.',
  'يوم الزهرة (243 يومًا أرضيًا) أطول من سنتها (225 يومًا).|A day on Venus (243 Earth days) is longer than its year (225 days).',
  'تدور محطة الفضاء الدولية حول الأرض كل 90 دقيقة تقريبًا بسرعة نحو 28 ألف كم/س.|The ISS circles Earth about every 90 minutes at roughly 28,000 km/h.',
  'مجرة درب التبانة تضم مئات المليارات من النجوم.|The Milky Way holds hundreds of billions of stars.',
  'آثار أقدام رواد أبولو على القمر باقية لأنه لا توجد رياح أو أمطار تمحوها.|Apollo footprints on the Moon last because no wind or rain erases them.',
  'في الفضاء لا ينتقل الصوت لأنه لا يوجد هواء ينقله.|Sound cannot travel in space because there is no air to carry it.',
  'مسبار فويجر 1 على بعد أكثر من 24 مليار كم من الأرض.|Voyager 1 is more than 24 billion km from Earth.',
  'يبتعد القمر عن الأرض نحو 3.8 سم كل عام.|The Moon drifts away from Earth about 3.8 cm every year.',
  'يمكن أن تتسع الشمس لأكثر من مليون كرة بحجم الأرض.|The Sun could hold over a million Earth-sized spheres.',
  'تدور الأرض حول الشمس بسرعة نحو 107 آلاف كم/س.|Earth orbits the Sun at about 107,000 km/h.',
  'سنة نبتون الواحدة تعادل نحو 165 سنة أرضية.|One Neptune year lasts about 165 Earth years.',
  'للمريخ قمران صغيران هما فوبوس وديموس.|Mars has two small moons, Phobos and Deimos.',
  'أكبر قمر في المجموعة الشمسية هو جانيميد قمر المشتري، وهو أكبر من عطارد.|The largest moon is Jupiter’s Ganymede, bigger than Mercury.',
  'قد يزداد طول رائد الفضاء عدة سنتيمترات في الفضاء بسبب انعدام الوزن.|Astronauts can grow a few centimetres taller in space due to weightlessness.',
  'يوم المشتري نحو 10 ساعات فقط، فهو أسرع الكواكب دورانًا.|A Jupiter day lasts only about 10 hours, the fastest spin of any planet.',
  'سطح عطارد مليء بالفوهات ويشبه القمر كثيرًا.|Mercury is covered with craters and looks a lot like the Moon.',
  'إشارة فويجر 1 تحتاج أكثر من 22 ساعة لتصل إلى الأرض.|Signals from Voyager 1 take over 22 hours to reach Earth.',
  'الضوء الذي نراه من النجوم البعيدة رسالة من الماضي لأنه سافر سنوات طويلة.|Light from distant stars is a message from the past, since it travelled for years.',
  'أقرب نجم بعد الشمس يحتاج ضوؤه نحو 4.2 سنة ليصل إلينا.|Light from the nearest star after the Sun takes about 4.2 years to reach us.',
  'عمر الكون نحو 13.8 مليار سنة.|The universe is about 13.8 billion years old.',
  'يرى رواد المحطة الدولية شروق الشمس نحو 16 مرة كل يوم.|ISS astronauts see about 16 sunrises every day.',
  'الشمس ليست كرة صلبة، بل كرة هائلة من البلازما الساخنة.|The Sun is not solid: it is a giant ball of hot plasma.',
  'الأرض ليست كروية تمامًا، فهي مفلطحة قليلًا عند القطبين.|Earth is not a perfect sphere: it is slightly flattened at the poles.',
  'يحتاج ضوء الشمس نحو 5 ساعات ليصل إلى بلوتو.|Sunlight needs about 5 hours to reach Pluto.',
  'في انعدام الوزن لا تسقط دموع الرائد بل تتجمع كقطرة حول عينه.|In weightlessness an astronaut’s tears don’t fall; they cling in a blob around the eye.',
  'تحتاج المركبة إلى سرعة نحو 11.2 كم/ث لتهرب من جاذبية الأرض.|A spacecraft needs about 11.2 km/s to escape Earth’s gravity.',
  'مشى 12 إنسانًا فقط على سطح القمر خلال برنامج أبولو.|Only 12 people walked on the Moon during Apollo.',
  'اكتُشف أكثر من 5000 كوكب خارج المجموعة الشمسية.|More than 5,000 planets have been found beyond our solar system.',
  'تأسست وكالة الفضاء المصرية عام 2018.|The Egyptian Space Agency was established in 2018.',
  'مسبار باركر الشمسي يتجاوز 600 ألف كم/س، أسرع جسم صنعه الإنسان.|The Parker Solar Probe tops 600,000 km/h, the fastest human-made object.',
  'يوم القمر الكامل من شروق لشروق يعادل نحو 29.5 يومًا أرضيًا.|A full Moon day, sunrise to sunrise, lasts about 29.5 Earth days.',
  'الهيدروجين أكثر العناصر وفرة في الكون.|Hydrogen is the most abundant element in the universe.',
  'على نبتون أسرع رياح في المجموعة الشمسية، وتتجاوز 2000 كم/س.|Neptune has the fastest winds in the solar system, over 2,000 km/h.',
  'الصوت لا ينتقل في الفضاء لأنه لا يوجد هواء.|Sound cannot travel through space because there is no air.',
  'فويجر 1 أبعد جسم صنعه الإنسان، وهو الآن في الفضاء بين النجوم.|Voyager 1 is the farthest human-made object, now in interstellar space.'
];

/* ---------- استكشف | Explore (emoji, cat, title, summary, details) ---------- */
const XC = [['sun|dark|near|life', ''], ['all', '🌟 الكل|🌟 All'], ['sun', '☀️ النجوم|☀️ Stars'], ['dark', '🌌 الكون الكبير|🌌 Deep Space'], ['near', '🌙 جيراننا|🌙 Neighbours'], ['life', '👨‍🚀 الإنسان والتقنية|👨‍🚀 People & Tech']].slice(1);
const XI = [
  ['☀️', 'sun', 'الشمس|The Sun', 'النجم الذي يضيء ويدفئ كل شيء.|The star that lights and warms everything.', 'الشمس نجم متوسط الحجم يشكّل 99.8% من كتلة المجموعة الشمسية. تندمج فيها نحو 600 مليون طن من الهيدروجين كل ثانية، وستستمر في الإضاءة نحو 5 مليارات سنة أخرى.|The Sun is a medium-sized star holding 99.8% of the solar system’s mass. It fuses about 600 million tonnes of hydrogen every second and will keep shining for about 5 billion more years.'],
  ['💫', 'sun', 'المستعر الأعظم|Supernova', 'انفجار نجم ضخم في نهاية حياته.|A massive star’s explosive death.', 'حين ينفد وقود نجم ضخم ينهار قلبه ثم ينفجر، وقد يفوق لمعانه لمعان مجرة كاملة لفترة قصيرة. هذه الانفجارات صنعت عناصر مثل الحديد والكالسيوم الموجودة في أجسامنا.|When a massive star runs out of fuel its core collapses and it explodes, briefly outshining a whole galaxy. Such blasts forged elements like the iron and calcium in our bodies.'],
  ['🔭', 'dark', 'السنة الضوئية|The Light-Year', 'وحدة لقياس المسافات الكونية.|A unit for cosmic distances.', 'السنة الضوئية هي المسافة التي يقطعها الضوء في سنة، أي نحو 9.46 تريليون كم. حين ترى نجمًا يبعد 100 سنة ضوئية فأنت تراه كما كان قبل 100 عام.|A light-year is the distance light travels in a year, about 9.46 trillion km. When you see a star 100 light-years away you see it as it was 100 years ago.'],
  ['🕳️', 'dark', 'الثقوب السوداء|Black Holes', 'جاذبية لا يفلت منها حتى الضوء.|Gravity so strong even light is trapped.', 'تتكون بعض الثقوب السوداء من انهيار نجوم ضخمة، وفي مركز مجرتنا ثقب أسود هائل كتلته نحو 4 ملايين شمس. الحد الذي لا عودة بعده يسمى أفق الحدث.|Some black holes form when giant stars collapse, and at our galaxy’s centre sits a monster of about 4 million Suns. The point of no return is called the event horizon.'],
  ['🌌', 'dark', 'المجرات|Galaxies', 'جزر هائلة من النجوم والغاز والغبار.|Giant islands of stars, gas and dust.', 'درب التبانة مجرة حلزونية بعرض نحو 100 ألف سنة ضوئية، ويُقدَّر عدد المجرات في الكون المرصود بمئات المليارات.|The Milky Way is a spiral galaxy about 100,000 light-years across, and the observable universe holds hundreds of billions of galaxies.'],
  ['⏳', 'dark', 'عمر الكون|Age of the Universe', 'من الانفجار العظيم إلى اليوم.|From the Big Bang to today.', 'بدأ الكون قبل نحو 13.8 مليار سنة بالانفجار العظيم وما زال يتمدد. وُلدت الشمس بعد ذلك بنحو 9 مليارات سنة.|The universe began about 13.8 billion years ago with the Big Bang and is still expanding. The Sun was born roughly 9 billion years later.'],
  ['🌙', 'near', 'القمر|The Moon', 'رفيق الأرض الوحيد.|Earth’s only natural companion.', 'يبعد القمر نحو 384 ألف كم، ويُظهر لنا وجهًا واحدًا دائمًا لأن دورانه حول نفسه يساوي دورانه حول الأرض. مشى عليه 12 إنسانًا خلال برنامج أبولو.|The Moon is about 384,000 km away and always shows us one face because its spin matches its orbit. Twelve people walked on it during Apollo.'],
  ['☄️', 'near', 'المذنبات|Comets', 'كرات جليد وغبار لها ذيول.|Dusty snowballs with tails.', 'عند اقتراب المذنب من الشمس يتبخر جزء منه فيتكوّن رأس لامع وذيل قد يمتد ملايين الكيلومترات، ويتجه الذيل دائمًا بعيدًا عن الشمس.|Near the Sun a comet’s ice vaporizes, forming a bright head and a tail that can stretch millions of km, always pointing away from the Sun.'],
  ['🪨', 'near', 'الكويكبات والنيازك|Asteroids & Meteorites', 'صخور فضائية بأحجام مختلفة.|Space rocks of every size.', 'الكويكبات صخور تدور حول الشمس. إذا دخلت قطعة صغيرة جو الأرض احترقت وظهرت شهابًا، وإن وصلت إلى الأرض سُميت نيزكًا.|Asteroids are rocks orbiting the Sun. A small piece entering our air burns up as a meteor; if it reaches the ground it is a meteorite.'],
  ['🌈', 'near', 'الشفق القطبي|Polar Auroras', 'ستائر ضوء ملونة قرب القطبين.|Curtains of coloured light near the poles.', 'تنطلق جسيمات مشحونة من الشمس فيوجهها المجال المغناطيسي للأرض نحو القطبين، فتصطدم بذرات الغلاف الجوي وتضيء بألوان خضراء وحمراء.|Charged particles from the Sun are steered by Earth’s magnetic field toward the poles, hitting atmospheric atoms and glowing green and red.'],
  ['🪐', 'near', 'الكواكب القزمة|Dwarf Planets', 'عوالم صغيرة مثل بلوتو.|Small worlds like Pluto.', 'هي أجرام كروية تدور حول الشمس لكنها لم تُخلِ مدارها من الأجرام الأخرى، ومنها بلوتو وسيريس وإيريس وهاوميا وماكيماكي.|They are round bodies orbiting the Sun that have not cleared their orbits: Pluto, Ceres, Eris, Haumea and Makemake.'],
  ['👨‍🚀', 'life', 'يوم في حياة رائد الفضاء|An Astronaut’s Day', 'كيف يعيش الرواد في انعدام الوزن؟|How do astronauts live weightless?', 'يمارس الرائد نحو ساعتين من التمارين يوميًا لحماية عضلاته وعظامه، وينام في كيس نوم مثبّت بالجدار حتى لا يطفو.|Astronauts exercise about two hours a day to protect muscles and bones, and sleep in wall-mounted sleeping bags so they don’t drift.'],
  ['🛰️', 'life', 'الأقمار الصناعية|Satellites', 'عيون وآذان حول الأرض.|Eyes and ears around Earth.', 'تدور آلاف الأقمار الصناعية حول الأرض، وتخدم الاتصالات والطقس وتحديد المواقع GPS ومراقبة المناخ.|Thousands of satellites orbit Earth, serving communications, weather, GPS navigation and climate monitoring.'],
  ['👽', 'life', 'هل نحن وحدنا؟|Are We Alone?', 'البحث عن حياة خارج الأرض.|The search for life beyond Earth.', 'لم نعثر حتى الآن على حياة خارج الأرض، لكن العلماء يبحثون في المريخ وفي محيطات أوروبا وأنسيلادوس وفي آلاف الكواكب الخارجية. شرط الحياة كما نعرفها: ماء سائل ومصدر طاقة.|We have not found life beyond Earth yet, but scientists search Mars, the oceans of Europa and Enceladus, and thousands of exoplanets. Life as we know it needs liquid water and an energy source.'],
  ['🌍', 'life', 'النطاق الصالح للحياة|The Habitable Zone', 'مسافة تسمح بوجود الماء السائل.|A distance that allows liquid water.', 'هو المدى حول النجم الذي لا يكون فيه الكوكب شديد الحرارة ولا شديد البرودة، والأرض تقع في نطاق الشمس.|It is the range around a star where a planet is neither too hot nor too cold; Earth sits in the Sun’s.']
];

/* ---------- بنك الأسئلة | Quiz bank: [سؤال, [الصحيح أولًا, ...], شرح] ---------- */
const Q = [
  ['ما أكبر كواكب المجموعة الشمسية؟|Which is the largest planet?', ['المشتري|Jupiter', 'زحل|Saturn', 'الأرض|Earth']],
  ['أي كوكب يُعرف بالكوكب الأحمر؟|Which planet is called the Red Planet?', ['المريخ|Mars', 'الزهرة|Venus', 'عطارد|Mercury']],
  ['من أول إنسان سافر إلى الفضاء؟|Who was the first human in space?', ['يوري جاجارين|Yuri Gagarin', 'نيل أرمسترونج|Neil Armstrong', 'باز ألدرين|Buzz Aldrin']],
  ['كم يستغرق ضوء الشمس ليصل إلى الأرض؟|How long does sunlight take to reach Earth?', ['نحو 8 دقائق|About 8 minutes', 'نحو 8 ثوانٍ|About 8 seconds', 'نحو 8 ساعات|About 8 hours']],
  ['أي كوكب هو الأسخن؟|Which planet is the hottest?', ['الزهرة|Venus', 'عطارد|Mercury', 'المريخ|Mars']],
  ['في أي عام مشى الإنسان على القمر لأول مرة؟|In which year did humans first walk on the Moon?', ['1969|1969', '1957|1957', '1981|1981']],
  ['أي كوكب له أشهر حلقات؟|Which planet has the most famous rings?', ['زحل|Saturn', 'المشتري|Jupiter', 'نبتون|Neptune']],
  ['ما أقرب كوكب إلى الشمس؟|Which planet is closest to the Sun?', ['عطارد|Mercury', 'الزهرة|Venus', 'الأرض|Earth']],
  ['كم عدد كواكب المجموعة الشمسية؟|How many planets are in the solar system?', ['8|8', '9|9', '7|7']],
  ['ما أول قمر صناعي في التاريخ؟|What was the first artificial satellite?', ['سبوتنيك 1|Sputnik 1', 'هابل|Hubble', 'فويجر 1|Voyager 1']],
  ['أي كوكب يدور وكأنه يتدحرج على جنبه؟|Which planet spins on its side?', ['أورانوس|Uranus', 'نبتون|Neptune', 'المريخ|Mars']],
  ['على أي كوكب يوجد أوليمبوس مونس؟|On which planet is Olympus Mons?', ['المريخ|Mars', 'الأرض|Earth', 'الزهرة|Venus']],
  ['لماذا لا ينتقل الصوت في الفضاء؟|Why can’t sound travel in space?', ['لا يوجد هواء ينقله|There is no air to carry it', 'لأن الفضاء شديد البرودة|Space is too cold', 'لأن الصوت أبطأ من الضوء|Sound is slower than light']],
  ['ما اسم المجرة التي نعيش فيها؟|What is our galaxy called?', ['درب التبانة|The Milky Way', 'أندروميدا|Andromeda', 'المثلث|Triangulum']],
  ['أي كوكب هو الأبعد عن الشمس؟|Which planet is farthest from the Sun?', ['نبتون|Neptune', 'أورانوس|Uranus', 'زحل|Saturn']],
  ['أي تلسكوب أُطلق عام 2021 ويرصد بالأشعة تحت الحمراء؟|Which telescope launched in 2021 and sees in infrared?', ['جيمس ويب|James Webb', 'هابل|Hubble', 'كيبلر|Kepler']],
  ['أي كوكب يومه أطول من سنته؟|Which planet has a day longer than its year?', ['الزهرة|Venus', 'المريخ|Mars', 'المشتري|Jupiter']],
  ['ما الشمس؟|What is the Sun?', ['نجم|A star', 'كوكب|A planet', 'قمر|A moon']],
  ['أي كوكب كثافته أقل من كثافة الماء؟|Which planet is less dense than water?', ['زحل|Saturn', 'المشتري|Jupiter', 'نبتون|Neptune']],
  ['كم عمر الشمس تقريبًا؟|About how old is the Sun?', ['4.6 مليار سنة|4.6 billion years', '4.6 مليون سنة|4.6 million years', '46 مليار سنة|46 billion years']],
  ['كل كم دقيقة تدور المحطة الدولية حول الأرض؟|How often does the ISS circle Earth?', ['كل 90 دقيقة تقريبًا|About every 90 min', 'كل 24 ساعة|Every 24 hours', 'كل 9 دقائق|Every 9 min']],
  ['ما أبعد جسم صنعه الإنسان؟|What is the farthest human-made object?', ['فويجر 1|Voyager 1', 'هابل|Hubble', 'كيريوسيتي|Curiosity']],
  ['أي كوكب جاذبيته الأعلى؟|Which planet has the strongest gravity?', ['المشتري|Jupiter', 'الأرض|Earth', 'المريخ|Mars']],
  ['ما المهمة التي دارت حول القمر دون رواد عام 2022؟|Which 2022 mission flew around the Moon without crew?', ['أرتميس 1|Artemis I', 'أبولو 11|Apollo 11', 'هابل|Hubble']],
  ['كم تقريبًا تغطي المياه من سطح الأرض؟|How much of Earth’s surface is water?', ['نحو 71%|About 71%', 'نحو 30%|About 30%', 'نحو 95%|About 95%']],
  ['كم يبتعد القمر عن الأرض كل عام؟|How far does the Moon drift from Earth each year?', ['نحو 3.8 سم|About 3.8 cm', 'نحو 38 سم|About 38 cm', 'نحو 3.8 متر|About 3.8 m']],
  ['أي كوكب فيه البقعة الحمراء العظيمة؟|Which planet has the Great Red Spot?', ['المشتري|Jupiter', 'زحل|Saturn', 'المريخ|Mars']],
  ['أي مركبة هبطت على المريخ عام 2012؟|Which rover landed on Mars in 2012?', ['كيريوسيتي|Curiosity', 'أبولو 11|Apollo 11', 'فويجر 2|Voyager 2']],
  ['ما اسم أكبر أقمار المشتري؟|What is Jupiter’s largest moon?', ['جانيميد|Ganymede', 'أوروبا|Europa', 'آيو|Io', 'كاليستو|Callisto'], 'جانيميد أكبر قمر في المجموعة الشمسية كلها، وهو أكبر من كوكب عطارد.|Ganymede is the largest moon in the whole solar system, bigger than Mercury.'],
  ['من أول امرأة سافرت إلى الفضاء؟|Who was the first woman in space?', ['فالنتينا تيريشكوفا|Valentina Tereshkova', 'سالي رايد|Sally Ride', 'كاثرين جونسون|Katherine Johnson'], 'سافرت تيريشكوفا على متن فوستوك 6 في يونيو 1963.|Tereshkova flew aboard Vostok 6 in June 1963.'],
  ['من أول إنسان خطا على سطح القمر؟|Who was the first person to step on the Moon?', ['نيل أرمسترونج|Neil Armstrong', 'باز ألدرين|Buzz Aldrin', 'مايكل كولينز|Michael Collins'], 'خطا أرمسترونج أولًا ثم تبعه ألدرين، أما كولينز فبقي في المركبة الأم.|Armstrong stepped out first, then Aldrin; Collins stayed in the command module.'],
  ['أي جرم أُعيد تصنيفه ككوكب قزم عام 2006؟|Which world was reclassified as a dwarf planet in 2006?', ['بلوتو|Pluto', 'نبتون|Neptune', 'القمر|The Moon'], 'قرر الاتحاد الفلكي الدولي ذلك لأن بلوتو لم يُخلِ مداره من الأجرام الأخرى.|The IAU decided this because Pluto has not cleared its orbit of other bodies.'],
  ['بين أي كوكبين يقع حزام الكويكبات الرئيسي؟|Between which two planets is the main asteroid belt?', ['المريخ والمشتري|Mars and Jupiter', 'الأرض والمريخ|Earth and Mars', 'زحل وأورانوس|Saturn and Uranus'], 'يحوي الحزام ملايين الصخور، وأكبر أجرامه الكوكب القزم سيريس.|The belt holds millions of rocks; its largest member is the dwarf planet Ceres.'],
  ['مم تتكون الشمس أساسًا؟|What is the Sun mainly made of?', ['هيدروجين وهيليوم|Hydrogen and helium', 'حديد ونيكل|Iron and nickel', 'أكسجين ونيتروجين|Oxygen and nitrogen'], 'نحو 73% هيدروجين و25% هيليوم تقريبًا من كتلتها.|Roughly 73% hydrogen and 25% helium by mass.'],
  ['ما الجسم الذي لا يستطيع الضوء الإفلات من جاذبيته؟|Which object has gravity so strong light cannot escape?', ['الثقب الأسود|A black hole', 'النجم النيوتروني|A neutron star', 'القزم الأبيض|A white dwarf'], 'حدود اللاعودة حوله تسمى أفق الحدث.|The point of no return around it is called the event horizon.'],
  ['كم تبلغ سرعة الضوء تقريبًا؟|About how fast does light travel?', ['300 ألف كم/ث|300,000 km/s', '30 ألف كم/ث|30,000 km/s', '3 ملايين كم/ث|3 million km/s'], 'بهذه السرعة يصل ضوء الشمس إلينا خلال نحو 8 دقائق.|At this speed sunlight reaches us in about 8 minutes.'],
  ['ما السنة الضوئية؟|What is a light-year?', ['وحدة لقياس المسافة|A unit of distance', 'وحدة لقياس الزمن|A unit of time', 'وحدة لقياس السرعة|A unit of speed'], 'هي المسافة التي يقطعها الضوء في سنة، نحو 9.46 تريليون كم.|It is the distance light covers in a year, about 9.46 trillion km.'],
  ['أي كوكب يُلقّب بتوأم الأرض لتقارب حجمهما؟|Which planet is called Earth’s twin because of its similar size?', ['الزهرة|Venus', 'المريخ|Mars', 'عطارد|Mercury'], 'قطر الزهرة نحو 95% من قطر الأرض، لكن ظروفها شديدة القسوة.|Venus is about 95% of Earth’s width, but its conditions are brutal.'],
  ['ما أقرب نجم إلى نظامنا الشمسي؟|Which star is closest to our solar system?', ['بروكسيما سنتوري|Proxima Centauri', 'الشعرى اليمانية|Sirius', 'منكب الجوزاء|Betelgeuse'], 'يبعد نحو 4.2 سنة ضوئية.|It lies about 4.2 light-years away.'],
  ['أي كوكب يملك أكبر عدد من الأقمار المعروفة؟|Which planet has the most known moons?', ['زحل|Saturn', 'المشتري|Jupiter', 'الأرض|Earth'], 'يملك زحل أكثر من 140 قمرًا مؤكدًا، والعدد يزداد مع الاكتشافات.|Saturn has well over 140 confirmed moons and the count keeps growing.'],
  ['ما أقرب مجرة حلزونية كبيرة إلى درب التبانة؟|What is the nearest large spiral galaxy to the Milky Way?', ['أندروميدا|Andromeda', 'سحابة ماجلان الكبيرة|Large Magellanic Cloud', 'M87|M87'], 'تبعد نحو 2.5 مليون سنة ضوئية وتقترب منا ببطء.|About 2.5 million light-years away and slowly approaching us.'],
  ['ما أكثر العناصر وفرة في الكون؟|What is the most abundant element in the universe?', ['الهيدروجين|Hydrogen', 'الأكسجين|Oxygen', 'الحديد|Iron'], 'يشكل نحو 75% من المادة العادية.|It makes up about 75% of ordinary matter by mass.'],
  ['أي مركبة جوالة هبطت على المريخ في فبراير 2021؟|Which rover landed on Mars in February 2021?', ['بيرسيفيرنس|Perseverance', 'كيريوسيتي|Curiosity', 'سوجورنر|Sojourner'], 'حملت معها المروحية إنجينيوتي.|It carried the Ingenuity helicopter.'],
  ['ما أول كائن حي دار حول الأرض؟|Which was the first animal to orbit Earth?', ['الكلبة لايكا|Laika the dog', 'القرد هام|Ham the chimp', 'القطة فيليسيت|Felicette the cat'], 'سافرت لايكا على متن سبوتنيك 2 في نوفمبر 1957.|Laika flew on Sputnik 2 in November 1957.'],
  ['ما سبب تعاقب الليل والنهار؟|What causes day and night?', ['دوران الأرض حول محورها|Earth spinning on its axis', 'دوران الأرض حول الشمس|Earth orbiting the Sun', 'دوران القمر حول الأرض|The Moon orbiting Earth'], 'تكمل الأرض دورة حول محورها كل نحو 24 ساعة.|Earth turns once on its axis about every 24 hours.'],
  ['ما سبب الفصول الأربعة؟|What causes the seasons?', ['ميل محور الأرض|Earth’s axial tilt', 'اقتراب الأرض وابتعادها عن الشمس|Earth’s distance from the Sun', 'دورة القمر|The Moon’s cycle'], 'يميل المحور نحو 23.4 درجة فتتغير زاوية أشعة الشمس.|The 23.4° tilt changes the angle of sunlight through the year.'],
  ['ما سبب الشفق القطبي؟|What causes the polar auroras?', ['جسيمات شمسية تصطدم بغلاف الأرض الجوي|Solar particles hitting Earth’s atmosphere', 'انعكاس الجليد لضوء القمر|Ice reflecting moonlight', 'غبار الكويكبات|Asteroid dust'], 'يوجّه المجال المغناطيسي الجسيمات نحو القطبين.|Earth’s magnetic field funnels the particles toward the poles.'],
  ['أي مذنب شهير يُرى من الأرض كل 76 عامًا تقريبًا؟|Which famous comet returns about every 76 years?', ['هالي|Halley', 'هيل-بوب|Hale-Bopp', 'شوماخر-ليفي|Shoemaker-Levy'], 'آخر ظهور له كان عام 1986، والقادم نحو 2061.|It last appeared in 1986; the next is around 2061.'],
  ['متى يحدث الكسوف الشمسي؟|When does a solar eclipse happen?', ['حين يمر القمر بين الأرض والشمس|When the Moon passes between Earth and the Sun', 'حين تمر الأرض بين القمر والشمس|When Earth passes between the Moon and Sun', 'حين يتوقف ضوء الشمس|When the Sun stops shining'], 'أما الخسوف القمري فيحدث عندما يقع القمر في ظل الأرض.|A lunar eclipse happens when the Moon enters Earth’s shadow.'],
  ['كم يستغرق القمر ليدور دورة كاملة حول الأرض؟|How long does the Moon take to orbit Earth once?', ['نحو 27 يومًا|About 27 days', 'نحو 7 أيام|About 7 days', 'نحو 365 يومًا|About 365 days'], 'ودورة الأطوار من هلال إلى هلال تستغرق نحو 29.5 يومًا.|The cycle of phases takes about 29.5 days.'],
  ['أي كوكب يكمل دورته حول الشمس في أقل وقت؟|Which planet orbits the Sun the fastest?', ['عطارد|Mercury', 'الزهرة|Venus', 'الأرض|Earth'], 'سنة عطارد 88 يومًا أرضيًا.|A Mercury year is 88 Earth days.'],
  ['ما أول مكوك فضاء أُطلق في مهمة مدارية؟|Which was the first space shuttle to fly into orbit?', ['كولومبيا|Columbia', 'ديسكفري|Discovery', 'أتلانتس|Atlantis'], 'انطلق في أبريل 1981.|It launched in April 1981.'],
  ['أي مهمة أبولو عادت بسلام رغم انفجار خزان الأكسجين؟|Which Apollo mission returned safely despite an oxygen tank explosion?', ['أبولو 13|Apollo 13', 'أبولو 11|Apollo 11', 'أبولو 17|Apollo 17'], 'حدث ذلك في أبريل 1970 ولم يهبط الطاقم على القمر.|It happened in April 1970 and the crew never landed on the Moon.'],
  ['أي لون من ألوان النجوم يدل على الأسخن؟|Which star colour means the hottest?', ['الأزرق|Blue', 'الأحمر|Red', 'الأصفر|Yellow'], 'قد تتجاوز حرارة سطح النجوم الزرقاء 30 ألف درجة مئوية.|Blue stars can exceed 30,000°C at the surface.'],
  ['ما مصدر طاقة الشمس؟|What powers the Sun?', ['الاندماج النووي|Nuclear fusion', 'الاحتراق الكيميائي|Chemical burning', 'الانشطار النووي|Nuclear fission'], 'تندمج نوى الهيدروجين في اللب فتتحول إلى هيليوم وتُطلق طاقة.|Hydrogen nuclei fuse into helium in the core, releasing energy.'],
  ['كم تبلغ حرارة لب الشمس تقريبًا؟|About how hot is the Sun’s core?', ['15 مليون درجة مئوية|15 million °C', '5500 درجة مئوية|5,500 °C', '150 ألف درجة مئوية|150,000 °C'], 'أما سطحها فنحو 5500°م فقط.|Its surface is only about 5,500°C.'],
  ['أي قمر يدور حول زحل ويملك غلافًا جويًا كثيفًا؟|Which moon of Saturn has a thick atmosphere?', ['تيتان|Titan', 'أنسيلادوس|Enceladus', 'ميماس|Mimas'], 'على تيتان بحيرات من الميثان السائل.|Titan has lakes of liquid methane.'],
  ['أي قمر يُعتقد أن تحت جليده محيطًا ضخمًا من الماء؟|Which moon is thought to hide a huge ocean under its ice?', ['أوروبا|Europa', 'آيو|Io', 'فوبوس|Phobos'], 'يُعد أوروبا هدفًا رئيسيًا في البحث عن حياة.|Europa is a prime target in the search for life.'],
  ['ماذا يُسمّى رائد الفضاء الروسي؟|What is a Russian astronaut called?', ['كوزمونوت|Cosmonaut', 'تايكونوت|Taikonaut', 'أستروبوي|Astroboy'], 'ويُسمّى رائد الفضاء الصيني تايكونوت.|A Chinese astronaut is called a taikonaut.'],
  ['كم عدد الكواكب الصخرية في المجموعة الشمسية؟|How many rocky planets are in the solar system?', ['4|4', '2|2', '6|6'], 'هي عطارد والزهرة والأرض والمريخ.|Mercury, Venus, Earth and Mars.'],
  ['كم تبلغ جاذبية القمر مقارنة بالأرض؟|How strong is the Moon’s gravity compared with Earth’s?', ['نحو سدسها|About one-sixth', 'نحو نصفها|About half', 'مثلها تقريبًا|About the same'], 'لهذا يبدو المشي على القمر كالقفز الطويل.|That is why walking on the Moon looks like bouncing.'],
  ['ثقب أي مجرة ظهر في أول صورة لثقب أسود عام 2019؟|Whose black hole appeared in the first-ever image in 2019?', ['M87|M87', 'درب التبانة|The Milky Way', 'أندروميدا|Andromeda'], 'ثم صُوّر ثقب مجرتنا Sgr A* عام 2022.|The Milky Way’s own Sgr A* was imaged in 2022.'],
  ['ما الغاز الأكثر وجودًا في هواء الأرض؟|Which gas is most abundant in Earth’s air?', ['النيتروجين|Nitrogen', 'الأكسجين|Oxygen', 'ثاني أكسيد الكربون|Carbon dioxide'], 'نحو 78% نيتروجين و21% أكسجين.|About 78% nitrogen and 21% oxygen.'],
  ['لماذا يبدو المريخ أحمر؟|Why does Mars look red?', ['بسبب أكسيد الحديد (الصدأ) في تربته|Iron oxide (rust) in its soil', 'بسبب حرارته العالية|Because it is extremely hot', 'بسبب بحار من الحمم|Seas of lava'], 'غبار المريخ الناعم يلوّن سماءه أيضًا بدرجات الوردي.|Fine Martian dust tints its sky pinkish too.'],
  ['كم مرة تقريبًا يرى رواد المحطة الدولية شروق الشمس يوميًا؟|About how many sunrises do ISS astronauts see each day?', ['نحو 16 مرة|About 16', 'مرة واحدة|Once', 'نحو 4 مرات|About 4'], 'لأنها تدور حول الأرض كل 90 دقيقة تقريبًا.|Because it circles Earth about every 90 minutes.'],
  ['كم عمر الكون تقريبًا؟|About how old is the universe?', ['13.8 مليار سنة|13.8 billion years', '4.6 مليار سنة|4.6 billion years', '138 مليون سنة|138 million years'], 'بدأ بالانفجار العظيم.|It began with the Big Bang.'],
  ['ما الكوكب الخارجي؟|What is an exoplanet?', ['كوكب يدور حول نجم غير الشمس|A planet orbiting a star other than the Sun', 'كوكب بلا غلاف جوي|A planet with no atmosphere', 'قمر يدور حول كوكب|A moon orbiting a planet'], 'اكتُشف منها أكثر من 5000 كوكب.|More than 5,000 have been found.'],
  ['ما اسم الصخرة الفضائية التي تصل فعلًا إلى سطح الأرض؟|What is a space rock that actually reaches Earth’s surface called?', ['نيزك|Meteorite', 'شهاب|Meteor', 'مذنب|Comet'], 'أما الشهاب فهو الخط المضيء الذي نراه أثناء احتراقه في الجو.|The meteor is the streak of light seen while it burns up in the air.'],
  ['ما اسم مجرتنا؟|What is our galaxy called?',['درب التبانة|The Milky Way','أندروميدا|Andromeda','المثلثة|Triangulum'],'نحن نعيش في مجرة درب التبانة، وهي حلزونية تضم مئات المليارات من النجوم.|We live in the spiral Milky Way, home to hundreds of billions of stars.'],
  ['أي كوكب يدور على جانبه تقريبًا؟|Which planet spins almost on its side?',['أورانوس|Uranus','نبتون|Neptune','المريخ|Mars'],'محور أورانوس مائل نحو 98 درجة.|Uranus is tilted about 98 degrees.'],
  ['من أول إنسان مشى على القمر؟|Who was the first person to walk on the Moon?',['نيل أرمسترونغ|Neil Armstrong','باز ألدرين|Buzz Aldrin','يوري جاجارين|Yuri Gagarin'],'مشى أرمسترونغ على القمر في 20 يوليو 1969 ضمن أبولو 11.|Armstrong stepped onto the Moon on 20 July 1969 during Apollo 11.'],
  ['ما اسم التلسكوب الفضائي الذي أُطلق في ديسمبر 2021؟|Which space telescope launched in December 2021?',['جيمس ويب|James Webb','هابل|Hubble','كبلر|Kepler'],'يرصد جيمس ويب الكون بالأشعة تحت الحمراء.|James Webb observes the universe in infrared.'],
  ['كم يستغرق ضوء القمر ليصل إلى الأرض؟|How long does Moonlight take to reach Earth?',['نحو ثانية وثلث|About 1.3 seconds','8 دقائق|8 minutes','ساعة|1 hour'],'القمر يبعد نحو 384,000 كم.|The Moon is about 384,000 km away.']
];

/* ---------- الإنجازات | Badges ---------- */
const BADGES = [
  ['planets', '🪐', 'زرت كل الكواكب|Visited every planet'],
  ['rocket', '🚀', 'أطلقت صاروخًا|Launched a rocket'],
  ['pages', '📖', 'قلّبت كل الصفحات|Read every page'],
  ['events', '🕰️', 'قرأت 8 أحداث|Read 8 events'],
  ['explore', '🔭', 'فتحت 6 بطاقات|Opened 6 cards'],
  ['quiz', '🏆', 'حصلت على 80% في الاختبار|Scored 80% in the quiz'],
  ['team', '☁️', 'قابلت فريق Akatsuki|Met Team Akatsuki']
];

/* ---------- الفريق | Team ---------- */
const TM = [['محمد عبدالعال بخيت|Mohamed Abdelaal Bakhit', '🚀'], ['محمد مجدي عنتر|Mohamed Magdy Antar', '🛰️'], ['محمد علي عبدالغفار|Mohamed Ali Abdelghaffar', '🌠'], ['محمد محمود محمد|Mohamed Mahmoud Mohamed', '🪐'], ['محمود رضا محمود|Mahmoud Reda Mahmoud', '☄️']];
