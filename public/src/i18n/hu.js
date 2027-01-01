/**
 * Magyar nyelvi szótár — MI - a lelki tükör v3.0
 * 0-PII, 0 gombvégi nyíl, 0 középpontos meta-lánc.
 */

export const hu = {
  appName: 'MI - a lelki tükör',
  shortName: 'MI',
  subtitle: 'Csendes, kétoldalú önismereti tér',

  nav: {
    rooms: 'Szobák',
    play: 'Játék',
    bridge: 'Híd',
    radar: 'Radar',
    settings: 'Beállítások'
  },

  aiStatus: {
    dualReady: 'Élő M.I. aktív (2 kulcs, automatikus átváltás kész)',
    singleKey: 'Élő M.I. aktív (1 kulcs — második tartalék kulcs még nincs beállítva)',
    onlineNoKey: 'Szinkron él, de nincs beállított M.I. kulcs — helyi tükör-motor aktív',
    offlineLocal: 'Helyi tükör-motor aktív (offline is működik)'
  },

  helper: {
    sectionTitle: '30 másodperces Segítő Nyitány',
    startButton: 'Segítő indítása',
    skipButton: 'Folytatom a tükröt',
    doneLabel: 'Készen állsz a következő lépésre.',
    lelassulas: {
      title: 'Lassíts le',
      subtitle: 'Nyugodt légzésritmus a beszélgetés vagy írás előtt',
      phases: [
        'Lélegezz be lassan 4 másodpercig',
        'Tartsd bent kíméletesen 4 másodpercig',
        'Fújd ki hosszan 6 másodpercig'
      ]
    },
    kimondas: {
      title: 'Mondd ki most, nyugodtan — Segítő mondó',
      subtitle: 'Kíméletes kapaszkodó, hogy ne maradjon benned',
      phases: [
        'Fújd ki nyugodtan — most biztonságos megszólalni.',
        'Ne tedd el későbbre: az a legjobb, ha akkor mondod ki, amikor éppen benned van.',
        'Fogalmazd meg egy higgadt mondattal, mi érintett meg most.'
      ],
      openersTitle: 'Választható nyitómondatok',
      openers: [
        'Most történt valami, ami megérintett, és szeretném még most, nyugodtan elmondani, hogy ne gyűljön bennem.',
        'Nem hibáztatni akarlak, csak fontos nekem, hogy most rögtön jelezzem, ez most rosszul esett.',
        'Álljunk meg egy percre, mert most érzek valamit, amit jobb együtt, higgadtan kimondani, mint később.'
      ]
    }
  },

  patternMap: {
    title: 'Minta-térkép',
    nodes: {
      surface: 'Felszín',
      hiddenNeed: 'Rejtett igény',
      oldPattern: 'Régi minta',
      firstStep: 'Első lépés'
    }
  },

  rooms: {
    sectionTitle: 'Önismereti szobák',
    freeBadge: 'Alap',
    proBadge: 'Pro előnézet',
    startRoom: 'Tükör indítása',
    nextStep: 'Következő lépés',
    prevStep: 'Előző lépés',
    finishRoom: 'Ülés lezárása',
    emotionLabel: 'Érzelmi hőmérő (1–10)',
    dictateButton: 'Diktálás (hu-HU)',
    dictateStop: 'Diktálás leállítása',
    followUpLabel: 'Gyengéd visszakérdezés',

    deep_mirror: {
      title: 'Mély Tükör',
      description: 'Nyolc lépéses, nyugodt elmélyülés egy visszatérő helyzet vagy belső feszültség mögötti igényeid megértéséhez.',
      steps: {
        1: {
          prompt: 'Mi történt pontosan, amit egy külső szemlélő is látott vagy hallott volna?',
          followUp: 'Ha leveszed róla az értelmezést, mi marad pusztán tényként?',
          placeholder: 'Írd le röviden, ítélkezés nélkül...'
        },
        2: {
          prompt: 'Milyen testi érzet vagy első gondolat jelent meg benned ebben a pillanatban?',
          followUp: 'Hol érzed ezt most a testedben?',
          placeholder: 'Például szorítás a mellkasban, sietség...'
        },
        3: {
          prompt: 'Melyik érzés írja le leginkább, amit most megélsz?',
          followUp: 'Van-e mögötte egy csendesebb, sebezhetőbb érzés is?',
          placeholder: 'Például kimerültség, bizonytalanság, csalódottság...'
        },
        4: {
          prompt: 'Mi volt az a számodra fontos érték vagy igény, ami itt sérült vagy figyelmet kért?',
          followUp: 'Ha ez az igény megkapná, amire vágyik, hogyan éreznéd magad?',
          placeholder: 'Például kiszámíthatóság, meghallgatottság, pihenés...'
        },
        5: {
          prompt: 'Ismerős ez a reakció egy korábbi élethelyzetből vagy régi családi mintából?',
          followUp: 'Mit próbált megvédeni benned ez a régi minta?',
          placeholder: 'Mikor érezted ugyanezt korábban...'
        },
        6: {
          prompt: 'Mit feltételeztél a másik fél szándékáról, és mi lehet egy jóindulatúbb magyarázat?',
          followUp: 'Mi történik, ha két egymástól független valóság is létezhet egyszerre?',
          placeholder: 'Alternatív, nyugodtabb olvasat...'
        },
        7: {
          prompt: 'Mi az a legkisebb, kíméletes kérés, amit most meg tudsz fogalmazni magad vagy a másik felé?',
          followUp: 'Hogyan hangzik ez hibáztatás nélkül, jelen időben?',
          placeholder: 'Számomra most sokat segítene, ha...'
        },
        8: {
          prompt: 'Mi lesz az első apró, megvalósítható lépésed a következő 24 órában?',
          followUp: 'Mi segít emlékezni erre akkor is, ha visszatér a rohanás?',
          placeholder: 'Egyetlen konkrét, apró lépés...'
        }
      }
    },

    flash_mirror: {
      title: 'Villám-Tükör',
      description: 'Négy gyors, 30 másodperces segítővel támogatott lépés akut feszültség vagy azonnali tisztázás esetére.',
      steps: {
        1: {
          prompt: 'Mi az az egy mondat, ami most leginkább nyomja a szívedet?',
          followUp: 'Tudod ezt még egyszerűbben, egyetlen tiszta kijelentésben?',
          placeholder: 'Most az érintett meg, hogy...'
        },
        2: {
          prompt: 'Milyen érzés és milyen belső igény van most ebben a mondatban?',
          followUp: 'Mire van most szükséged ahhoz, hogy kicsit könnyebb legyen?',
          placeholder: 'Érzés és igény...'
        },
        3: {
          prompt: 'Ha most higgadtan megszólalsz, mi az, amit biztosan nem akarsz bántásból mondani?',
          followUp: 'Mi marad meg, ha elengeded a védekezést?',
          placeholder: 'Amit tiszta szándékkal képviselek...'
        },
        4: {
          prompt: 'Fogalmazd meg a nyitó mondatodat, amivel most biztonságosan elindíthatod a beszélgetést.',
          followUp: 'Készen állsz kimondani, vagy jól esne előtte még egy levegő?',
          placeholder: 'Nyugodt nyitó mondat...'
        }
      }
    },

    couple_bridge: {
      title: 'Páros Híd',
      description: 'Öt lépéses kéttelefonos összehangolás: mindkét fél külön válaszol, majd a rendszer közös, hibáztatásmentes hidat épít.',
      steps: {
        1: {
          prompt: 'Mi volt az a közös pillanat vagy helyzet az elmúlt napokban, amiről most megosztanád a nézőpontodat?',
          followUp: 'Maradj ennél az egy helyzetnél, hogy átlátható maradjon.',
          placeholder: 'A helyzet rövid leírása...'
        },
        2: {
          prompt: 'Mit éltél meg benne belül, amikor ez történt?',
          followUp: 'Melyik szó írja le leginkább a belső állapotodat?',
          placeholder: 'Amit belül éreztem...'
        },
        3: {
          prompt: 'Mi az a fontos szükségleted, ami ebben a helyzetben láthatatlan maradt?',
          followUp: 'Miért fontos ez neked a közös életetekben?',
          placeholder: 'Amire szükségem lett volna...'
        },
        4: {
          prompt: 'Mit becsülsz a másikban még ebben a nehezebb pillanatban is?',
          followUp: 'Egyetlen őszinte mondat a közös alapról.',
          placeholder: 'Amit továbbra is értékelek benne...'
        },
        5: {
          prompt: 'Milyen apró, kölcsönös gesztus segítene a következő 7 napban?',
          followUp: 'Legyen könnyű, konkrét és mindkettőtök számára teljesíthető.',
          placeholder: 'Egy apró közös lépés...'
        }
      }
    },

    resource_mirror: {
      title: 'Erőforrás-Tükör',
      description: 'Négy lépéses feltöltő szoba a belső tartalékok, megtartó kapcsolatok és bevált kapaszkodók összegyűjtésére.',
      steps: {
        1: {
          prompt: 'Mi adott neked az elmúlt héten legalább egy rövid pillanatnyi nyugalmat vagy örömöt?',
          followUp: 'Mi volt ebben az a rész, ami valóban feltöltött?',
          placeholder: 'Egy apró, jó pillanat...'
        },
        2: {
          prompt: 'Milyen saját erősséged segített át egy korábbi nehézségen?',
          followUp: 'Hogyan néz ki ez az erősség ma, a jelenlegi helyzetedben?',
          placeholder: 'Például türelem, humor, kitartás...'
        },
        3: {
          prompt: 'Kikre vagy mire tudsz biztonsággal támaszkodni, amikor elfáradsz?',
          followUp: 'Kitől tudnál ma egy kis figyelmet vagy csendet kérni?',
          placeholder: 'Megtartó kapcsolatok vagy szokások...'
        },
        4: {
          prompt: 'Milyen kíméletes esti vagy reggeli rituálét viszel tovább ezen a héten?',
          followUp: 'Legyen elég kicsi ahhoz, hogy fáradtan is jóleső legyen.',
          placeholder: 'Például 5 perc séta vagy csendes tea...'
        }
      }
    },

    post_conflict_restart: {
      title: 'Konfliktus utáni újrakezdés',
      description: 'Pro előnézeti szoba: négy lépéses jóvátételi és visszakapcsolódási tér egy nehezebb vita után.',
      steps: {
        1: {
          prompt: 'Mi az, ami már lecsendesedett benned a vita óta, és mi maradt még érzékeny?',
          followUp: 'Nem kell mindent egyszerre megoldani, elég az első réteget látni.',
          placeholder: 'Ami bennem leülepedett...'
        },
        2: {
          prompt: 'Hol érzed, hogy a saját reakciód is hozzátett a feszültséghez?',
          followUp: 'Ez nem önvád, hanem őszinte felelősségvállalás.',
          placeholder: 'Az én részem ebben...'
        },
        3: {
          prompt: 'Mit szeretnél most jó szívvel hallani vagy megérteni a másik oldaláról?',
          followUp: 'Milyen nyitott kérdéssel tudsz közeledni hozzá?',
          placeholder: 'Kíváncsi vagyok arra, hogy...'
        },
        4: {
          prompt: 'Milyen nyugodt gesztussal zárjátok le ezt a kört, hogy újra biztonságban érezzétek magatokat?',
          followUp: 'Egy ölelés, egy közös séta vagy egy rövid köszönöm.',
          placeholder: 'A visszakapcsolódás első jele...'
        }
      }
    }
  },

  bridge: {
    title: 'Páros Híd',
    subtitle: 'Két külön telefonon megírt nézőpontból születő közös, hibáztatásmentes levél',
    submitA: 'Beküldés Partner A néven',
    submitB: 'Beküldés Partner B néven',
    waitingPartner: 'Várakozás a másik fél válaszaira',
    letterTitle: 'Közös Híd levél',
    stepsTitle: '3 lépés a következő 7 napra',
    refreshList: 'Híd frissítése',
    deleteBridge: 'Híd törlése'
  },

  radar: {
    title: 'Minta-radar',
    subtitle: 'Érzelmi hőmérő trend és mentett önismereti ülések',
    trendTitle: 'Érzelmi hőmérő alakulása',
    sessionsTitle: 'Mentett ülések',
    emptySessions: 'Még nincs mentett önismereti ülés.',
    exportJson: 'Adatok exportálása',
    importJson: 'Adatok importálása'
  },

  settings: {
    title: 'Beállítások',
    connectionSection: 'Kapcsolat és szinkron',
    backendUrlLabel: 'Backend URL',
    secretLabel: 'Szobakód / Titok',
    saveConnection: 'Kapcsolat mentése',
    testConnection: 'Kapcsolat próbája',
    copyInviteLink: 'Meghívó link másolása',
    profilesSection: 'Profilok és Segítő mód',
    partnerALabel: 'Partner A megnevezés',
    partnerBLabel: 'Partner B megnevezés',
    helperModeALabel: 'Partner A segítő mód',
    helperModeBLabel: 'Partner B segítő mód',
    languageLabel: 'Nyelv',
    themeLabel: 'Megjelenés',
    themeLight: 'Nappali Pergamen',
    themeDark: 'Esti Gyertyafény',
    vaultSection: 'PIN-trezor és biztonság',
    vaultLockModeLabel: 'Automatikus zárás',
    vaultImmediate: 'Azonnal',
    vault2m: '2 perc',
    vault5m: '5 perc',
    unlockVault: 'Trezor feloldása',
    lockVault: 'Trezor zárolása',
    resetPin: 'PIN visszaállítása',
    resetConfirmPhrase: 'TÖRLÉS',
    resetConfirmHelp: 'Mindkét partner megerősítő szava szükséges a visszaállításhoz.'
  },

  warnings: {
    fileProtocol: 'Helyi fájl (file://) módban futsz. A teljes PWA, kamera/mikrofon és szinkron funkciókhoz nyisd meg HTTPS vagy localhost címről.'
  },

  legal: {
    aiNotice: 'EU AI Act 50. cikk szerinti tájékoztatás: a visszajelzéseket mesterséges intelligencia vagy helyi szabályalapú tükör-motor generálja.',
    nonMedicalNotice: 'Ez az alkalmazás nem orvosi, nem pszichoterápiás és nem krízisintervenciós eszköz. Súlyos lelki krízis esetén fordulj szakemberhez vagy hívd a segélyhívót.'
  },

  templates: {
    sectionTitle: 'Elrendezés és modern skin (4 sablon)',
    sectionDesc: 'Válassz a négy teljesen eltérő felületi stílus és elrendezés közül egyetlen érintéssel.',
    editorial: {
      title: 'Pergamen Napló',
      desc: 'Meleg, egyoszlopos szerkesztőségi önismereti tér'
    },
    playful: {
      title: 'Játékos Stúdió',
      desc: 'Élénk korall és menta modern kártyás, játékos felület'
    },
    bento: {
      title: 'Bento Műszerfal',
      desc: 'Aszimmetrikus modern rács és gyors státuszcsempék'
    },
    zen: {
      title: 'Minimalista Fókusz',
      desc: 'Skandináv csend, levegős elrendezés, nulla vizuális zaj'
    }
  },

  play: {
    heading: 'Játékos Önfejlesztés',
    lead: 'Kvízek, pontgyűjtő célok, közös páros társasjáték és gyakorlati önismereti tudástár mindkettőtöknek.',
    tabs: {
      quizzes: 'Kvízek',
      board: 'Társasjáték',
      goals: 'Célok',
      knowledge: 'Tudástár'
    },
    xpBar: {
      coupleTitle: 'Közös páros szint',
      activeLabel: 'Aktív profil pontja',
      partnerLabel: 'Másik partner pontja',
      nextLevel: 'Következő szintig hátravan',
      maxLevel: 'Elértétek a legmagasabb közös szintet'
    },
    levels: {
      1: '1. szint — Figyelő',
      2: '2. szint — Tükörjáró',
      3: '3. szint — Őszinte Hang',
      4: '4. szint — Szövetséges',
      5: '5. szint — Harmónia Mestere'
    },
    quizUi: {
      startBtn: 'Kvíz indítása',
      replayBtn: 'Újrajátszás',
      completedBadge: 'Teljesítve',
      backBtn: 'Vissza a kvízekhez',
      finishBtn: 'Eredmény megtekintése',
      rewardLabel: 'Bónusz jutalom',
      resultTitle: 'Kvíz teljesítve',
      insightLabel: 'Önismereti visszajelzés'
    },
    quizzes: {
      love_language: {
        title: 'Szeretetnyelv és kötődés',
        desc: 'Fedezd fel, melyik gesztus tölt fel téged és a párodat a leginkább a hétköznapokban.',
        questions: {
          ll_1: {
            prompt: 'Egy húzós munkanap után mi adja neked a legnagyobb megkönnyebbülést a párodtól?',
            options: [
              'Ha telefon nélkül leül mellém, és 15 percig csak rám figyel.',
              'Ha levesz rólam egy esti teendőt kérés nélkül.',
              'Ha megölel és elmondja, mennyire értékeli, amit ma végigcsináltam.'
            ],
            insights: [
              'Erős nálad a minőségi idő igénye: az osztatlan jelenlét adja a biztonságot.',
              'A szívességek nyelve sokat jelent számodra: a cselekvő gondoskodásból érzed a törődést.',
              'Az elismerő szavak és a testi közelség együtt gyorsan lecsendesítik benned a stresszt.'
            ]
          },
          ll_2: {
            prompt: 'Mikor érzed a legtisztábban, hogy fontos vagy a kapcsolatban?',
            options: [
              'Amikor spontán érkezik egy kedves üzenet vagy apró meglepetés.',
              'Amikor közös élményt, sétát vagy programot tervezünk.',
              'Amikor nehéz pillanatban megfogja a kezem, és mellettem marad.'
            ],
            insights: [
              'A figyelmesség és az apró jelek emlékeztetnek arra, hogy akkor is gondolnak rád, ha külön vagytok.',
              'A közös élmények építik nálad leginkább a kapcsolódás élményét.',
              'A fizikai jelenlét és érintés közvetlen nyugtató jelzés az idegrendszerednek.'
            ]
          },
          ll_3: {
            prompt: 'Ha feszült a légkör köztetek, melyik gesztus nyit meg a leggyorsabban?',
            options: [
              'Egy nyugodt mondat arról, hogy miért vagyok fontos neki most is.',
              'Egy rövid szünet után közös tea vagy séta kettesben.',
              'Egy hosszú, csendes ölelés magyarázkodás nélkül.'
            ],
            insights: [
              'A szóbeli megerősítés csökkenti benned leghatékonyabban a bizonytalanságot.',
              'A közös, nyugodt ritmus segít visszatalálni az „egy csapat vagyunk” érzéshez.',
              'Az érintés szavak nélkül is képes megszakítani a feszült spirált.'
            ]
          },
          ll_4: {
            prompt: 'Te magad hogyan mutatod ki leggyakrabban a szeretetedet?',
            options: [
              'Gyakorlati segítséggel, szervezéssel és gondoskodással.',
              'Őszinte bókokkal, bátorítással és apró figyelmességekkel.',
              'Közös programokkal, összebújással és figyelemmel.'
            ],
            insights: [
              'Gyakran úgy adunk szeretetet, ahogy mi magunk is várjuk — érdemes megkérdezni a párod kedvencét is.',
              'A kimondott elismerés hatalmas érzelmi tartalékot képez a nehezebb napokra.',
              'A minőségi közös idő az egyik legerősebb kapcsolati védőháló.'
            ]
          }
        }
      },
      comm_reflex: {
        title: 'Kommunikációs reflex',
        desc: 'Gyakorold játékosan a vádaskodásmentes én-üzeneteket és a nyugodt határhúzást.',
        questions: {
          cr_1: {
            prompt: 'A párod már harmadszor néz a telefonjára beszélgetés közben. Melyik reakció épít hidat?',
            options: [
              '„Téged sosem érdekel, amit mondok, mindig csak a telefonodat bámulod.”',
              '„Fontos nekem ez a beszélgetés, és jól esne, ha most 10 percre félretennénk a telefonokat.”',
              'Inkább elhallgatok, és egész este nem szólok hozzá.'
            ],
            insights: [
              'A „sosem / mindig” szavak védekezést indítanak el — próbáld jelen idejű kéréssé alakítani.',
              'Tiszta én-üzenet: megnevezted az igényedet vádaskodás nélkül, így könnyebb hozzá kapcsolódni.',
              'A csendes visszahúzódás rövid távon véd, de bent halmozza a feszültséget.'
            ]
          },
          cr_2: {
            prompt: 'Érzed, hogy kezd felszökni benned az indulat egy vita közepén. Mi a legerősebb lépés?',
            options: [
              'Gyorsan elmondok mindent hangosabban, amíg friss.',
              'Ráhagyom az egészet, csak legyen vége, közben forr bennem minden.',
              '„Most túl feszült vagyok, tartsunk 15 perc szünetet, és utána nyugodtan folytassuk.”'
            ],
            insights: [
              'Magas pulzusnál az agy védekező üzemmódba vált — ilyenkor nehezebb valódi megoldást találni.',
              'A látszólagos béke mögött elnyomott érzés később erősebben térhet vissza.',
              'Az időkeretes szünet a leghatékonyabb konfliktus-fék: biztonságot ad, hogy visszatérsz.'
            ]
          },
          cr_3: {
            prompt: 'A párod elmondja, hogy megbántotta egy megjegyzésed. Hogyan reagálsz elsőként?',
            options: [
              '„Sajnálom, hogy ez rosszul esett — meséld el, hogyan élted meg.”',
              '„Ne vedd már ennyire a szívedre, csak vicceltem.”',
              '„Bezzeg te múlt héten sokkal durvábbat mondtál.”'
            ],
            insights: [
              'A másik érzésének elismerése azonnal csökkenti a feszültséget, még akkor is, ha nem akartál bántani.',
              'A szándék megmagyarázása az érzés meghallgatása előtt sokszor elutasításnak hat.',
              'A régi sérelmek behozása elviszi a fókuszt a jelenlegi helyzet gyógyításáról.'
            ]
          },
          cr_4: {
            prompt: 'Szeretnél egy kis egyedüllétet feltöltődéshez. Melyik megfogalmazás a legtisztább?',
            options: [
              '„Hagyjál már békén egy kicsit, elegem van mindenből.”',
              '„Nagyon elfáradtam ma, szükségem van 30 perc csendre, utána szívesen együtt vacsorázom veled.”',
              'Elvonulok szó nélkül a másik szobába.'
            ],
            insights: [
              'A hirtelen elutasítás mögött gyakran egyszerű fáradtság van — érdemes ezt nevén nevezni.',
              'Kiváló határhúzás: megmondtad az igényedet, az időkeretet és a visszakapcsolódás szándékát is.',
              'Egy rövid jelzés megelőzi, hogy a másik azt higgye, rá haragszol.'
            ]
          }
        }
      },
      self_growth: {
        title: 'Határhúzás és belső egyensúly',
        desc: 'Erősítsd az önismeretedet: hogyan maradj nyugodt, hiteles és magabiztos nyomás alatt is.',
        questions: {
          sg_1: {
            prompt: 'Valaki olyan szívességet kér, amire ma tényleg nincs kapacitásod. Mi az egészséges válasz?',
            options: [
              '„Ma sajnos nem fér bele az időmbe, de holnap délután szívesen segítek.”',
              'Igent mondok, aztán egész este dühös vagyok magamra.',
              'Hosszú kifogáslistát találok ki, hogy ne haragudjon meg.'
            ],
            insights: [
              'A kedves, rövid nemet mondás megóvja az energiádat és hosszú távon hitelesebbé tesz.',
              'A saját határaid átlépése csendes kiégéshez és rejtett nehezteléshez vezethet.',
              'Egy őszinte, rövid válasz általában jobban működik, mint a túlmagyarázás.'
            ]
          },
          sg_2: {
            prompt: 'Hibáztál valamiben, ami fontos volt. Melyik belső hang visz előre?',
            options: [
              '„Mindig mindent elrontok.”',
              '„Igazából a körülmények hibája volt, nem az enyém.”',
              '„Ez most nem sikerült, nézzük meg, mit tanulhatok belőle a következő alkalomra.”'
            ],
            insights: [
              'Az általánosító önkritika bénít — válaszd szét a tetteidet a saját értékedtől.',
              'A felelősség áthárítása rövid távon kényelmes, de elveszi tőled a fejlődés kulcsát.',
              'A növekedési szemlélet hibából tapasztalatot csinál, bűntudat nélkül.'
            ]
          },
          sg_3: {
            prompt: 'Mit teszel, amikor túlpörögnek a gondolataid este?',
            options: [
              'Még egy óráig görgetem a telefonomat, hátha eltereli a figyelmem.',
              'Leírok 3 dolgot, ami ma rendben volt, és 1 teendőt holnapra, majd leteszem.',
              'Addig rágódom rajta, amíg teljesen ki nem merülök.'
            ],
            insights: [
              'A késő esti képernyő inkább ébren tartja az idegrendszert, mint megnyugtatja.',
              'A papírra vagy tükörbe kiírt gondolat lezárja a belső kört és tehermentesíti az elmét.',
              'A körbe-körbe járó rágódást egy rövid légzőritmus vagy leírás gyorsan megszakítja.'
            ]
          },
          sg_4: {
            prompt: 'Mi jelzi számodra a legkorábban, hogy ideje lassítani?',
            options: [
              'Ha apró dolgokon is türelmetlenebbé válok és feszül a vállam.',
              'Csak akkor veszem észre, amikor már teljesen lemerültem.',
              'Általában mások szólnak rám, hogy feszült vagyok.'
            ],
            insights: [
              'A korai testi és érzelmi jelzések felismerése a legjobb önvédelmi szupererő.',
              'Érdemes napi 1 perc hőmérő-checket tartani még azelőtt, hogy elfogyna a tartalék.',
              'A külső visszajelzés értékes jelzőfény — vedd kíméletes meghívásnak a pihenésre.'
            ]
          }
        }
      },
      couple_sync: {
        title: 'Páros Tükör-Kvíz',
        desc: 'Töltsétek ki ketten vagy váltva: fedezd fel a közös ritmusotokat és a párod nézőpontját.',
        questions: {
          cs_1: {
            prompt: 'Melyik közös hétvégi program töltene fel kettőtöket a legjobban most?',
            options: [
              'Egy csendes természetközeli séta vagy kirándulás telefon nélkül.',
              'Közös főzés, nevetés és egy esti társasjáték otthon.',
              'Egy spontán kávézó, mozi vagy új hely felfedezése együtt.'
            ],
            insights: [
              'Beszéljétek meg, melyiket választotta a másik — ebből rögtön kész a következő közös randiötlet.',
              'Az otthoni játékos esték kis energiabefektetéssel is nagy közelséget adnak.',
              'Az újdonság élménye bizonyítottan frissíti a páros dinamikát.'
            ]
          },
          cs_2: {
            prompt: 'Miben vagytok a legerősebbek csapatként?',
            options: [
              'Abban, hogy nehezebb helyzetben is összezárunk és számíthatunk egymásra.',
              'A közös humorunkban és abban, hogy meg tudjuk nevettetni egymást.',
              'Abban, hogy őszintén meg tudjuk beszélni, mi zajlik bennünk.'
            ],
            insights: [
              'A megbízhatóság a párkapcsolati biztonság alapköve — mondd is ki ezt ma a párodnak.',
              'A közös humor az egyik legjobb feszültségoldó a mindennapokban.',
              'A nyílt, biztonságos kommunikáció bármelyik nehézségen átsegít.'
            ]
          },
          cs_3: {
            prompt: 'Melyik apró napi szokás erősítené meg a kapcsolatotokat ezen a héten?',
            options: [
              'Esténként 5 perc: „Mi volt ma a legjobb pillanatod?”',
              'Egy 20 másodperces ölelés hazaérkezéskor, rohanás nélkül.',
              'Heti 1 telefonmentes közös vacsora vagy séta.'
            ],
            insights: [
              'A rövid napi rituálék többet számítanak a hosszú távú boldogságnál, mint a ritka nagy gesztusok.',
              'A 20 másodperces ölelés bizonyítottan csökkenti a stresszhormon-szintet.',
              'A naptárba beírt közös idő megvédi a kapcsolatot a hétköznapi rohanástól.'
            ]
          },
          cs_4: {
            prompt: 'Mit szeretnél, ha a párod gyakrabban tudna rólad?',
            options: [
              'Hogy akkor is szeretem és értékelem, amikor fáradt vagy csendes vagyok.',
              'Hogy mikor mire vágyom igazán anélkül, hogy találgatnia kellene.',
              'Hogy mennyire hálás vagyok az apró dolgokért, amiket értem tesz.'
            ],
            insights: [
              'Egyetlen őszinte mondat ma este hatalmas megkönnyebbülést adhat mindkettőtöknek.',
              'Az igények kimondása nem önzőség, hanem térkép a párod kezébe.',
              'A kimondott hála azonnal emeli a kapcsolat érzelmi hőmérsékletét.'
            ]
          }
        }
      },
      daily_rituals: {
        title: 'Napi rituálék és közös ritmus',
        desc: 'Hogyan tartsátok meg a közelséget sűrű hétköznapokon is apró, jóleső szokásokkal.',
        questions: {
          dr_1: {
            prompt: 'Hogyan szereted a legjobban indítani a közös reggeleket?',
            options: [
              'Egy rövid közös kávéval vagy teával még a rohanás előtt.',
              'Egy meleg öleléssel és bátorító búcsúszóval az ajtóban.',
              'Csendes készülődéssel, majd egy kedves délelőtti üzenettel.'
            ],
            insights: [
              'A nap eleji 5 perces közös csend egész napra stabil alapot ad.',
              'A tudatos elköszönés apró, mégis meglepően erős kapcsolati horgony.',
              'A nyugodt reggeli tér és a napközbeni jelzés egyszerre tiszteli az önállóságot és a kötődést.'
            ]
          },
          dr_2: {
            prompt: 'Amikor mindketten hulla fáradtak vagytok este, mi működik a legjobban?',
            options: [
              'Összebújva nézni valamit könnyedén, komoly témák nélkül.',
              '10 percben megosztani, mi volt ma nehéz, aztán pihenni.',
              'Előre megbeszélni, hogy ma korai, csendes feltöltődős estét tartunk.'
            ],
            insights: [
              'A közös pihenés nyomás nélkül is töltekezés a kapcsolatnak.',
              'A rövid napi lezárás megakadályozza, hogy felgyűljenek a ki nem mondott dolgok.',
              'A fáradtság nyílt jelzése megelőzi a félreértéseket.'
            ]
          },
          dr_3: {
            prompt: 'Mi tesz igazán emlékezetessé egy közös hétvégét?',
            options: [
              'Ha legalább egy félnap teljesen spontán, kötöttségek nélkül telik.',
              'Ha előre kitalálunk egy közös élményt, amit már pénteken várunk.',
              'Ha marad idő közös programra és külön pihenésre is.'
            ],
            insights: [
              'A játékos spontaneitás friss levegőt visz a hétköznapi rutinba.',
              'A közös várakozás maga is örömforrás — már a tervezés összeköt.',
              'Az együtt töltött idő és az énidő egyensúlya hosszú távon tartja élénken a vágyat.'
            ]
          },
          dr_4: {
            prompt: 'Melyik játékos szokást próbálnátok ki már ezen a héten?',
            options: [
              'Heti egyszer húzni 1 közös páros kihívás-kártyát.',
              'Minden vasárnap 10 perces „Mi volt jó a héten?” visszatekintés.',
              'Egy közös, telefonmentes esti séta beszélgetéssel.'
            ],
            insights: [
              'A játékosság az egyik legerősebb ellenszere a hétköznapi szürkeségnek.',
              'A heti rendszeres hangolódás megelőzi a nagyobb feszültségek felgyűlését.',
              'Séta közben egymás mellett haladva sokkal könnyebb őszintén beszélgetni.'
            ]
          }
        }
      },
      trust_repair: {
        title: 'Bizalom, biztonság és újrakezdés',
        desc: 'Erősítsd a lelki biztonságot: ígéretek, bizonytalanság kezelése és tiszta bocsánatkérés.',
        questions: {
          tr_1: {
            prompt: 'Elfelejtettél egy apró dolgot, amit megígértél a párodnak. Mi építi vissza leggyorsabban a bizalmat?',
            options: [
              '„Igazad van, elnéztem — sajnálom, és most rögtön beírom, mikor pótolom.”',
              '„Annyi dolgom volt, nem is értem, miért csinálsz ebből ügyet.”',
              'Remélem, hogy nem veszi észre, és nem hozom szóba.'
            ],
            insights: [
              'A kifogásmentes felelősségvállalás és a konkrét jóvátétel még erősebbé teszi a bizalmat.',
              'A védekezés elbagatellizálja a másik csalódottságát, így elhúzódik a feszültség.',
              'A hallgatás bizonytalanságot szül — az őszinteség sokkal gyorsabban gyógyít.'
            ]
          },
          tr_2: {
            prompt: 'Hirtelen elbizonytalanodsz vagy féltékenység fut át rajtad. Mi a legtisztább lépés?',
            options: [
              'Számonkérem és faggatom, amíg meg nem nyugszom.',
              '„Most kicsit elbizonytalanodtam, és jól esne egy kis megerősítés tőled.”',
              'Hűvösen elzárkózom, hátha magától rájön.'
            ],
            insights: [
              'A számonkérés falat húz, még akkor is, ha valójában csak közelségre vágysz.',
              'A sebezhető, őszinte kérés azonnal felébreszti a párodban a gondoskodást.',
              'A néma távolságtartásból a másik gyakran haragot olvas ki, nem sebezhetőséget.'
            ]
          },
          tr_3: {
            prompt: 'Mi tesz igazán hitelessé egy bocsánatkérést egy nehezebb vita után?',
            options: [
              '„Bocsánat, de te is provokáltál.”',
              '„Jól van, sajnálom, felejtsük el.”',
              '„Sajnálom, hogy megbántottalak ezzel — legközelebb megállok előbb és nyugodtabban szólok.”'
            ],
            insights: [
              'A „de” szócska általában eltörli az előtte elhangzott bocsánatkérést.',
              'A gyors lezárás nem ad teret a megértésnek.',
              'A valódi bocsánatkérés elismeri a hatást és mutat egy új, biztonságosabb utat.'
            ]
          },
          tr_4: {
            prompt: 'Mitől érzed hosszú távon biztonságban magad a kapcsolatban?',
            options: [
              'Attól, hogy a nehéz témákat is meg lehet beszélni anélkül, hogy egymás ellen fordulnánk.',
              'Attól, ha soha egyetlen nézeteltérésünk sincs.',
              'Attól, ha mindenben pontosan ugyanazt gondoljuk.'
            ],
            insights: [
              'A valódi lelki biztonság az, amikor a különbségekből is közös megoldást tudtok építeni.',
              'A konfliktusmentesség illúzió — a jó javítási kultúra a valódi védőháló.',
              'Két különböző nézőpont gazdagítja a kapcsolatot, ha kölcsönös tisztelet kíséri.'
            ]
          }
        }
      }
    },
    boardUi: {
      title: 'Közös Út — Páros Társasjáték',
      subtitle: 'Dobjatok felváltva (Partner A és Partner B), teljesítsétek a mező kártyáját és gyűjtsetek közös pontokat!',
      rollBtn: 'Dobás a kockával',
      completeTurnBtn: 'Feladat teljesítve (pont jóváírása)',
      switchPlayerHint: 'Aktív játékos',
      lapLabel: 'Közös körök',
      turnsLabel: 'Teljesített körök',
      lastRollLabel: 'Utolsó dobás',
      lapBonusMsg: 'Közös kör teljesítve! +50 bónusz páros pont!',
      tileTypes: {
        start: 'Start mező',
        quiz: 'Villámkvíz mező',
        question: 'Őszinte kérdés',
        challenge: 'Közös kihívás',
        knowledge: 'Önismereti tipp',
        bonus: 'Bónusz mező'
      },
      tiles: {
        t0: { title: 'Közös rajt', body: 'Mondjátok ki egymásnak egy mondatban, miért jó ma együtt játszani.' },
        t1: { title: 'Hálás pillanat', body: 'Nevezz meg egy apró dolgot az elmúlt 3 napból, amiért hálás vagy a párodnak.' },
        t2: { title: 'Mennyire ismersz?', body: 'Tippeld meg, mi a párod kedvenc pihentető programja egy fárasztó hét után, majd ellenőrizzétek!' },
        t3: { title: '20 másodperces ölelés', body: 'Álljatok meg 20 másodpercre egy csendes, nyugodt ölelésre, majd vegyetek együtt egy mély levegőt.' },
        t4: { title: 'EMK aranytipp', body: 'Tipp: A „Te mindig...” helyett mondd azt: „Most ezt érzem, és az segítene nekem, ha...”' },
        t5: { title: 'Belső erősség', body: 'Mondj egy tulajdonságot, amit igazán csodálsz a párodban!' },
        t6: { title: 'Közös Bónusz +30 XP', body: 'Válasszatok ki együtt 1 közös mini-programot a következő 7 napra (séta, film, főzés vagy kávé).' },
        t7: { title: 'Szemkontaktus kihívás', body: 'Nézzetek egymás szemébe 15 másodpercig mosolyogva, szó nélkül, majd mondjátok el, milyen érzés volt.' },
        t8: { title: 'Villámkvíz: Szeretetnyelv', body: 'Melyik tölti fel gyorsabban a párodat ma: egy bók, egy ölelés vagy egy közös séta? Tippelj és kérdezd meg!' },
        t9: { title: '90 másodperces szabály', body: 'Tipp: Egy hirtelen érzelmi hullám biológiai csúcsa kb. 90 másodperc — ha ennyit kivársz, tisztábban tudsz szólni.' },
        t10: { title: 'Kívánság-kártya', body: 'Mi az az egy apró gesztus, aminek a héten nagyon örülnél a párodtól?' },
        t11: { title: 'Három gyors dicséret', body: 'Sorolj fel 3 dolgot 30 másodperc alatt, ami miatt szeretsz a pároddal lenni!' },
        t12: { title: 'Harmónia Bónusz +30 XP', body: 'Adjátok át egymásnak a „Közös Csapat” elismerést: mi volt a legjobb közös döntésetek az idén?' },
        t13: { title: 'Villámkvíz: Feltöltődés', body: 'Tippeld meg, mi esne a legjobban a párodnak egy szabad szombat reggelen!' },
        t14: { title: 'Érzelmi bankbetét', body: 'Tipp: A tartós párok 5 pozitív gesztust tesznek 1 nehéz helyzet mellé — minden apró kedvesség számít.' },
        t15: { title: 'Következő közös cél', body: 'Tűzzetek ki egy közös, játékos célt a következő hónapra, amit együtt fogtok megünnepelni!' }
      }
    },
    goalsUi: {
      title: 'Elérendő célok és küldetések',
      subtitle: 'Teljesíts napi és közös célokat pontokért — némelyik automatikusan kipipálódik használat közben!',
      markDoneBtn: 'Teljesítettem',
      doneBadge: 'Teljesítve',
      progressLabel: 'Teljesített célok'
    },
    goals: {
      goal_first_quiz: {
        title: 'Első önismereti kvíz',
        desc: 'Tölts ki legalább 1 önismereti vagy páros kvízt a Játék fülön.'
      },
      goal_board_turn: {
        title: 'Közös Út első lépés',
        desc: 'Dobj a kockával és teljesíts 1 feladatkártyát a társasjátékban.'
      },
      goal_partner_appreciation: {
        title: 'Mai elismerés a párodnak',
        desc: 'Mondj vagy írj ma egy konkrét, őszinte elismerést a párodnak, majd pipáld ki!'
      },
      goal_30s_helper: {
        title: '30 másodperces tudatos szünet',
        desc: 'Használd a Villám-Tükör 30 mp-es segítő nyitányát (Lassíts le vagy Mondd ki most).'
      },
      goal_mirror_session: {
        title: 'Teljes Tükör-ülés',
        desc: 'Zárj le egy választott önismereti szobát és nézd meg a Minta-térképedet.'
      },
      goal_knowledge_card: {
        title: 'Tudásmorzsa elsajátítása',
        desc: 'Olvass el legalább 1 önismereti tudáskártyát a Tudástár fülön.'
      }
    },
    knowledgeUi: {
      title: 'Önismereti és Párkapcsolati Tudástár',
      subtitle: 'Gyorsan használható pszichológiai és kommunikációs alapelvek konkrét gyakorlatokkal, offline is.',
      readBtn: 'Elolvastam (+15 XP)',
      readBadge: 'Elolvasva',
      stepsHeading: 'Gyors gyakorlat (3 lépés)',
      categories: {
        all: 'Összes',
        communication: 'Kommunikáció',
        connection: 'Kapcsolódás',
        self: 'Önismeret',
        calm: 'Lecsillapodás'
      }
    },
    knowledge: {
      k_emk: {
        title: 'Erőszakmentes Kommunikáció (EMK) 4 lépése',
        summary: 'A vádaskodás nélküli párbeszéd váza: tény, érzés, szükséglet és konkrét, teljesíthető kérés.',
        steps: [
          'Mondd ki a megfigyelt tényt ítélkezés nélkül („Amikor később értél haza jelzés nélkül...”).',
          'Nevezd meg a saját érzésedet és igényedet („...aggódtam, mert fontos nekem a kiszámíthatóság.”).',
          'Fogalmazz meg egy apró, pozitív kérést („Kérlek, írj egy sort, ha 15 percnél többet csúszol.”).'
        ]
      },
      k_i_statement: {
        title: 'Az Én-üzenet képlete',
        summary: 'A „Te mindig...” kezdetű mondatok védekezést indítanak; az „Én most...” kezdet nyitottságot teremt.',
        steps: [
          'Kezdd önmagaddal: „Most azt élem meg, hogy...”',
          'Kerüld a „soha” és „mindig” általánosításokat.',
          'Zárd közös megoldással: „Hogyan tudnánk ezt együtt könnyebbé tenni?”'
        ]
      },
      k_love_languages: {
        title: 'Az 5 szeretetnyelv a gyakorlatban',
        summary: 'Elismerő szavak, minőségi idő, ajándékozás, szívességek és testi érintés — mindenki mástól töltődik fel.',
        steps: [
          'Figyeld meg, mire panaszkodik a párod a leggyakrabban — az gyakran a fő szeretetnyelvét mutatja.',
          'Kérdezzétek meg egymástól: „Melyik 2 dologból érzed leginkább, hogy fontos vagy?”',
          'Tegyél ma 1 apró gesztust a párod nyelvén, még ha nem az a te alapértelmezett nyelved.'
        ]
      },
      k_emotional_bank: {
        title: 'Érzelmi bankbetét (5:1 szabály)',
        summary: 'A kutatások szerint a kiegyensúlyozott kapcsolatokban 1 konfliktusra legalább 5 apró pozitív pillanat jut.',
        steps: [
          'Vedd észre a párod apró kapcsolódási kísérleteit (egy kérdés, egy vicc, egy pillantás).',
          'Fordulj feléjük rövid figyelemmel, ne legyints rájuk.',
          'Nap végén mondjatok egymásnak 1-1 apró köszönetet.'
        ]
      },
      k_attachment: {
        title: 'Kötődési minták röviden',
        summary: 'Stressz alatt valaki közelebb húzódik (megnyugtatást keres), más visszahúzódik (teret kér). Mindkettő védelem.',
        steps: [
          'Ismerd fel, te feszültségkor inkább beszélni akarsz azonnal, vagy elcsendesedni.',
          'Beszéljétek meg nyugodt pillanatban, mi ad biztonságot a másiknak vita közben.',
          'Használjátok a Villám-Tükör profilonkénti segítő módját (Lassíts le / Mondd ki most).'
        ]
      },
      k_boundaries: {
        title: 'Egészséges határok bűntudat nélkül',
        summary: 'A határ nem fal a másik ellen, hanem világos útmutató arról, hogyan tudtok hosszú távon jól együttműködni.',
        steps: [
          'Fogalmazz röviden, kedvesen és határozottan.',
          'Ajánlj alternatívát, ha szeretnél („Ma nem, de holnap délután igen.”).',
          'Tiszteld a párod nemet mondását is — ez építi a kölcsönös bizalmat.'
        ]
      },
      k_90sec_wave: {
        title: 'A 90 másodperces érzelmi hullám',
        summary: 'Egy erős stresszreakció kémiai lecsengése kb. 90 másodperc, ha közben nem tápláljuk tovább dühös gondolatokkal.',
        steps: [
          'Vedd észre a testi jelet (szapora szívverés, megfeszülő állkapocs).',
          'Indítsd el a 30 mp-es légzőgyűrűt: 4 mp be, 4 mp bent, 6 mp ki.',
          'Csak a hullám lecsengése után válaszolj — így önmagad maradsz.'
        ]
      },
      k_repair_attempt: {
        title: 'Javítási kísérlet vita közben',
        summary: 'A sikeres párok titka nem a vita hiánya, hanem az apró „fékező” mondatok, amelyek visszahozzák a csapatérzést.',
        steps: [
          'Mondj egy feszültségoldó mondatot: „Egy oldalon állunk, kezdjük újra nyugodtabban.”',
          'Ha a párod tesz egy békülő gesztust, fogadd el, ne told el büszkeségből.',
          'Zárjátok a beszélgetést 1 apró, következő 24 órás vállalással.'
        ]
      },
      k_active_listening: {
        title: 'Aktív hallgatás 3 kulcsa',
        summary: 'Amikor a párod beszél, gyakran nem azonnali tanácsra vágyik, hanem arra az élményre, hogy valóban érted őt.',
        steps: [
          'Tedd le a telefont és fordulj felé teljes figyelemmel 3 percre.',
          'Tükrözd vissza röviden: „Ha jól értem, most azért feszít ez, mert...”',
          'Kérdezd meg: „Most inkább meghallgatásra vágysz, vagy ötleteljünk együtt?”'
        ]
      },
      k_shared_vision: {
        title: 'Közös álmok és jövőkép',
        summary: 'A hétköznapi teendők mellett a közös jövőbeli célok tartják élénken a lelkesedést és az összetartozást.',
        steps: [
          'Írjatok fel 3 apró közös élményt, amit még idén át szeretnétek élni.',
          'Válasszatok ki 1-et és vegyétek fel a Saját közös célok közé.',
          'Ünnepeljétek meg közösen, amikor kipipáljátok!'
        ]
      }
    },
    challenges: {
      heading: 'Mai Páros Kihívás-kártya',
      subtitle: 'Húzzatok egy játékos közös feladatot 1 érintéssel, és gyűjtsetek bónusz páros pontot!',
      drawBtn: 'Új kártya húzása',
      completeBtn: 'Teljesítettük',
      completedLabel: 'Teljesített kihívások',
      cards: {
        ch_1: { title: '5 perces hálakör', body: 'Mondjatok felváltva 2-2 dolgot, amiért ma különösen örültetek egymásnak.' },
        ch_2: { title: 'Közös kedvenc emlék', body: 'Idézzétek fel az egyik legviccesebb vagy legmelegebb közös pillanatotokat 2 percben!' },
        ch_3: { title: 'Zene-ajánló kihívás', body: 'Küldjetek egymásnak 1-1 dalt, ami rólatok vagy a mai hangulatotokról szól, és hallgassátok meg együtt.' },
        ch_4: { title: '20 másodperces csendes ölelés', body: 'Kapcsoljátok ki 20 másodpercre a rohanást egy nyugodt, hosszú öleléssel és lassú kifújással.' },
        ch_5: { title: 'Titkos elismerés', body: 'Írj a párodnak egy rövid, őszinte dicséretet arról, mit becsülsz benne a legjobban ezen a héten.' },
        ch_6: { title: 'Szerepcsere-kérdés', body: 'Tippeld meg: mit választana a párod, ha ma este bármit csinálhatnátok 1 óráig?' },
        ch_7: { title: 'Mini randi-tervező', body: 'Találjatok ki 3 perc alatt egy 0 Ft-os vagy apró költségű közös hétvégi programot!' },
        ch_8: { title: 'Telefonmentes 30 perc', body: 'Tegyétek félre mindkét telefont 30 percre közös tea, főzés vagy beszélgetés mellé.' },
        ch_9: { title: 'Kívánság-csere', body: 'Mindketten mondjatok 1 apró, könnyen teljesíthető kérést a következő 48 órára.' },
        ch_10: { title: 'Erősség-tükör', body: 'Mondd el a párodnak egy helyzetet az elmúlt hónapból, amikor nagyon büszke voltál rá.' },
        ch_11: { title: 'Nevetés-kihívás', body: 'Oszd meg a legutóbbi apró bakidat vagy vicces sztoridat, amin ma már jóízűen lehet nevetni.' },
        ch_12: { title: 'Közös havi cél kitűzése', body: 'Válasszatok egy közös célt a következő 30 napra, és rögzítsétek a Saját céloknál!' }
      }
    },
    customGoalsUi: {
      heading: 'Saját közös és egyéni célok',
      subtitle: 'Adj hozzá saját elérendő célokat (pl. közös séta, heti randi, napi nyugalom) választott pontértékkel.',
      placeholder: 'Pl. Péntek este közös főzés telefon nélkül...',
      xpLabel: 'Pontérték',
      addBtn: 'Cél hozzáadása',
      emptyText: 'Még nincs saját célod — adj hozzá egyet felül, és gyűjtsetek pontokat!',
      doneBadge: 'Teljesítve',
      deleteBtn: 'Törlés'
    }
  },

  homeHero: {
    greetingPrefix: 'Üdv újra',
    subtitle: 'Válassz egy nyugodt önismereti szobát, vagy ugorj be a játékos kvízekbe és páros társasjátékba.',
    quickFlashBtn: 'Villám-Tükör indítása',
    quickPlayBtn: 'Játék és Kvízek',
    skinBtnLabel: 'Skin váltása',
    stepsUnit: 'lépés'
  }
};
