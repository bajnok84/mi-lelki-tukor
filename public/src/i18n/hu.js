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
  }
};
