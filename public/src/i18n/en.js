/**
 * English i18n dictionary — MI - a lelki tükör v3.0
 * 100% identical key structure to hu.js. 0-PII, 0 trailing arrows, 0 middle-dot chains.
 */

export const en = {
  appName: 'MI - a lelki tükör',
  shortName: 'MI',
  subtitle: 'A calm, two-sided space for self-reflection',

  nav: {
    rooms: 'Rooms',
    play: 'Play',
    bridge: 'Bridge',
    radar: 'Radar',
    settings: 'Settings'
  },

  aiStatus: {
    dualReady: 'Live AI active (2 keys, automatic failover ready)',
    singleKey: 'Live AI active (1 key — second backup key not configured yet)',
    onlineNoKey: 'Sync live, no AI key configured — local mirror engine active',
    offlineLocal: 'Local mirror engine active (works offline)'
  },

  helper: {
    sectionTitle: '30-Second Helper Opening',
    startButton: 'Start helper',
    skipButton: 'Continue to mirror',
    doneLabel: 'You are ready for the next step.',
    lelassulas: {
      title: 'Slow down',
      subtitle: 'Calm breathing rhythm before speaking or writing',
      phases: [
        'Breathe in slowly for 4 seconds',
        'Hold gently for 4 seconds',
        'Breathe out slowly for 6 seconds'
      ]
    },
    kimondas: {
      title: 'Say it now, calmly — Helper prompt',
      subtitle: 'A gentle anchor so nothing stays bottled up',
      phases: [
        'Breathe out calmly — it is safe to speak now.',
        'Do not save it for later: it is best to share while it is still fresh inside.',
        'Put what touched you into one calm sentence.'
      ],
      openersTitle: 'Optional opening sentences',
      openers: [
        'Something just happened that touched me, and I would like to share it calmly right now so it does not build up.',
        'I do not want to blame you; it just matters to me to let you know right away that this hurt.',
        'Let us pause for a minute, because I am feeling something right now that is better spoken calmly together than later.'
      ]
    }
  },

  patternMap: {
    title: 'Pattern Map',
    nodes: {
      surface: 'Surface',
      hiddenNeed: 'Hidden need',
      oldPattern: 'Old pattern',
      firstStep: 'First step'
    }
  },

  rooms: {
    sectionTitle: 'Reflection rooms',
    freeBadge: 'Core',
    proBadge: 'Pro preview',
    startRoom: 'Start mirror',
    nextStep: 'Next step',
    prevStep: 'Previous step',
    finishRoom: 'Finish session',
    emotionLabel: 'Emotion thermometer (1–10)',
    dictateButton: 'Dictate (en-US)',
    dictateStop: 'Stop dictation',
    followUpLabel: 'Gentle follow-up',

    deep_mirror: {
      title: 'Deep Mirror',
      description: 'An eight-step quiet reflection to uncover the needs behind a recurring moment or inner tension.',
      steps: {
        1: {
          prompt: 'What happened exactly that an outside observer would also have seen or heard?',
          followUp: 'When you remove interpretation, what remains purely as fact?',
          placeholder: 'Describe briefly without judgment...'
        },
        2: {
          prompt: 'What body sensation or first thought appeared in you at that moment?',
          followUp: 'Where do you notice this in your body right now?',
          placeholder: 'For example tightness in the chest, urgency...'
        },
        3: {
          prompt: 'Which feeling best describes what you are experiencing right now?',
          followUp: 'Is there a quieter, more vulnerable feeling underneath it?',
          placeholder: 'For example exhaustion, uncertainty, disappointment...'
        },
        4: {
          prompt: 'What important value or need of yours felt unseen or asked for care here?',
          followUp: 'If this need were met, how would you feel?',
          placeholder: 'For example predictability, being heard, rest...'
        },
        5: {
          prompt: 'Does this reaction feel familiar from an earlier time or an old family pattern?',
          followUp: 'What was that old pattern trying to protect in you?',
          placeholder: 'When did you feel something similar before...'
        },
        6: {
          prompt: 'What did you assume about the other person’s intent, and what could be a kinder explanation?',
          followUp: 'What shifts if two separate realities can both be true at once?',
          placeholder: 'An alternative, calmer reading...'
        },
        7: {
          prompt: 'What is the smallest, gentlest request you can make to yourself or the other person now?',
          followUp: 'How does it sound without blame, in the present tense?',
          placeholder: 'It would really help me right now if...'
        },
        8: {
          prompt: 'What will be your first small, doable step in the next 24 hours?',
          followUp: 'What will help you remember it when life speeds up again?',
          placeholder: 'One concrete, small step...'
        }
      }
    },

    flash_mirror: {
      title: 'Flash Mirror',
      description: 'Four quick steps supported by the 30-second helper for acute tension or immediate clarity.',
      steps: {
        1: {
          prompt: 'What is the one sentence weighing on your heart most right now?',
          followUp: 'Can you state it even more simply in one clear line?',
          placeholder: 'What touched me right now is...'
        },
        2: {
          prompt: 'What feeling and what inner need live inside that sentence?',
          followUp: 'What do you need right now to feel a little lighter?',
          placeholder: 'Feeling and need...'
        },
        3: {
          prompt: 'If you speak calmly right now, what do you definitely not want to say out of hurt?',
          followUp: 'What remains when you let go of defensiveness?',
          placeholder: 'What I stand for with clear intent...'
        },
        4: {
          prompt: 'Shape your opening sentence to start the conversation safely right now.',
          followUp: 'Are you ready to say it, or would one more breath help?',
          placeholder: 'Calm opening sentence...'
        }
      }
    },

    couple_bridge: {
      title: 'Couple Bridge',
      description: 'Five-step dual-phone alignment: each partner answers separately, then the system builds one blame-free bridge.',
      steps: {
        1: {
          prompt: 'What shared moment or situation from the past few days would you like to share your view on?',
          followUp: 'Stay with this single moment so things remain clear.',
          placeholder: 'Brief description of the situation...'
        },
        2: {
          prompt: 'What did you experience inside when this happened?',
          followUp: 'Which word best captures your inner state?',
          placeholder: 'What I felt inside...'
        },
        3: {
          prompt: 'What important need of yours stayed unseen in this moment?',
          followUp: 'Why does this matter to you in your shared life?',
          placeholder: 'What I needed...'
        },
        4: {
          prompt: 'What do you still appreciate in your partner even in this harder moment?',
          followUp: 'One honest sentence about your shared ground.',
          placeholder: 'What I continue to value in them...'
        },
        5: {
          prompt: 'What small mutual gesture would help over the next 7 days?',
          followUp: 'Keep it light, concrete, and doable for both of you.',
          placeholder: 'One small shared step...'
        }
      }
    },

    resource_mirror: {
      title: 'Resource Mirror',
      description: 'A four-step replenishing room to gather your inner reserves, supportive ties, and trusted anchors.',
      steps: {
        1: {
          prompt: 'What gave you at least one brief moment of calm or joy this past week?',
          followUp: 'Which part of it truly replenished you?',
          placeholder: 'A small, good moment...'
        },
        2: {
          prompt: 'Which personal strength helped you through an earlier difficulty?',
          followUp: 'How does that strength look today in your current situation?',
          placeholder: 'For example patience, humor, steadiness...'
        },
        3: {
          prompt: 'Who or what can you safely lean on when you feel tired?',
          followUp: 'Who could you ask for a little attention or quiet today?',
          placeholder: 'Supportive people or habits...'
        },
        4: {
          prompt: 'What gentle evening or morning ritual will you carry forward this week?',
          followUp: 'Keep it small enough to feel welcoming even when tired.',
          placeholder: 'For example a 5-minute walk or quiet tea...'
        }
      }
    },

    post_conflict_restart: {
      title: 'Post-Conflict Restart',
      description: 'Pro preview room: a four-step repair and reconnection space after a difficult argument.',
      steps: {
        1: {
          prompt: 'What has already settled in you since the argument, and what still feels tender?',
          followUp: 'You do not need to solve everything at once; just see the first layer.',
          placeholder: 'What has settled inside me...'
        },
        2: {
          prompt: 'Where do you notice your own reaction also added to the tension?',
          followUp: 'This is not self-blame, just honest ownership.',
          placeholder: 'My part in this...'
        },
        3: {
          prompt: 'What would you genuinely like to hear or understand from the other side now?',
          followUp: 'What open question could help you step closer?',
          placeholder: 'I am curious to understand...'
        },
        4: {
          prompt: 'What calm gesture could close this round so both of you feel safe again?',
          followUp: 'A hug, a short walk together, or a simple thank you.',
          placeholder: 'First sign of reconnection...'
        }
      }
    }
  },

  bridge: {
    title: 'Couple Bridge',
    subtitle: 'A shared, blame-free letter woven from two separate phone perspectives',
    submitA: 'Submit as Partner A',
    submitB: 'Submit as Partner B',
    waitingPartner: 'Waiting for the other partner’s answers',
    letterTitle: 'Shared Bridge Letter',
    stepsTitle: '3 steps for the next 7 days',
    refreshList: 'Refresh bridge',
    deleteBridge: 'Delete bridge'
  },

  radar: {
    title: 'Pattern Radar',
    subtitle: 'Emotion thermometer trend and saved reflection sessions',
    trendTitle: 'Emotion thermometer trend',
    sessionsTitle: 'Saved sessions',
    emptySessions: 'No saved reflection sessions yet.',
    exportJson: 'Export data',
    importJson: 'Import data'
  },

  settings: {
    title: 'Settings',
    connectionSection: 'Connection and sync',
    backendUrlLabel: 'Backend URL',
    secretLabel: 'Room code / Secret',
    saveConnection: 'Save connection',
    testConnection: 'Test connection',
    copyInviteLink: 'Copy invite link',
    profilesSection: 'Profiles and Helper mode',
    partnerALabel: 'Partner A label',
    partnerBLabel: 'Partner B label',
    helperModeALabel: 'Partner A helper mode',
    helperModeBLabel: 'Partner B helper mode',
    languageLabel: 'Language',
    themeLabel: 'Appearance',
    themeLight: 'Daylight Parchment',
    themeDark: 'Evening Candlelight',
    vaultSection: 'PIN vault and security',
    vaultLockModeLabel: 'Auto-lock',
    vaultImmediate: 'Immediately',
    vault2m: '2 minutes',
    vault5m: '5 minutes',
    unlockVault: 'Unlock vault',
    lockVault: 'Lock vault',
    resetPin: 'Reset PIN',
    resetConfirmPhrase: 'RESET',
    resetConfirmHelp: 'Both partners must enter the confirmation word to reset.'
  },

  warnings: {
    fileProtocol: 'Running from a local file (file://). Open via HTTPS or localhost for full PWA, microphone, and sync support.'
  },

  legal: {
    aiNotice: 'EU AI Act Article 50 notice: reflections are generated by artificial intelligence or a local rule-based mirror engine.',
    nonMedicalNotice: 'This app is not a medical, psychotherapeutic, or crisis-intervention tool. In a severe crisis, please contact a professional or emergency services.'
  },

  templates: {
    sectionTitle: 'Layout and modern skin (4 templates)',
    sectionDesc: 'Switch between four completely different visual styles and layouts with a single tap.',
    editorial: {
      title: 'Parchment Journal',
      desc: 'Warm single-column editorial space for quiet reflection'
    },
    playful: {
      title: 'Playful Studio',
      desc: 'Fresh coral and mint modern cards with a playful XP feel'
    },
    bento: {
      title: 'Bento Dashboard',
      desc: 'Asymmetric modern grid with crisp status and quick-start tiles'
    },
    zen: {
      title: 'Minimal Focus',
      desc: 'Scandinavian calm, airy spacing, and zero visual noise'
    }
  },

  play: {
    heading: 'Playful Self-Growth',
    lead: 'Quizzes, point-earning goals, a shared couple board game, and a practical self-discovery library for both partners.',
    tabs: {
      quizzes: 'Quizzes',
      board: 'Board Game',
      goals: 'Goals',
      knowledge: 'Library'
    },
    xpBar: {
      coupleTitle: 'Shared couple level',
      activeLabel: 'Active profile points',
      partnerLabel: 'Other partner points',
      nextLevel: 'Points to next level',
      maxLevel: 'You reached the highest shared level'
    },
    levels: {
      1: 'Level 1 — Observer',
      2: 'Level 2 — Mirror Walker',
      3: 'Level 3 — Honest Voice',
      4: 'Level 4 — Trusted Ally',
      5: 'Level 5 — Harmony Master'
    },
    quizUi: {
      startBtn: 'Start quiz',
      replayBtn: 'Play again',
      completedBadge: 'Completed',
      backBtn: 'Back to quizzes',
      finishBtn: 'See result',
      rewardLabel: 'Bonus reward',
      resultTitle: 'Quiz completed',
      insightLabel: 'Self-discovery insight'
    },
    quizzes: {
      love_language: {
        title: 'Love Language and Bonding',
        desc: 'Discover which everyday gestures recharge you and your partner the most.',
        questions: {
          ll_1: {
            prompt: 'After a demanding day, what brings you the biggest relief from your partner?',
            options: [
              'Sitting down without phones for 15 minutes of undivided attention.',
              'Taking an evening chore off my plate without being asked.',
              'A warm hug and hearing how much they appreciate my effort today.'
            ],
            insights: [
              'Quality time is a strong core need for you: undivided presence creates safety.',
              'Acts of service speak loudly to you: practical care translates directly to love.',
              'Words of affirmation paired with physical closeness quickly calm your nervous system.'
            ]
          },
          ll_2: {
            prompt: 'When do you feel most clearly that you matter in your relationship?',
            options: [
              'When a thoughtful message or small surprise arrives unexpectedly.',
              'When we plan a shared walk, date, or experience together.',
              'When they hold my hand and stay close during a difficult moment.'
            ],
            insights: [
              'Small thoughtful signals remind you that you are held in mind even when apart.',
              'Shared experiences are one of your strongest engines of closeness.',
              'Physical presence and touch act as an immediate calming anchor for you.'
            ]
          },
          ll_3: {
            prompt: 'When tension rises between you, which gesture opens your heart fastest?',
            options: [
              'A calm sentence reminding me why I still matter to them right now.',
              'Taking a short break and sharing a quiet cup of tea or walk.',
              'A long, quiet hug without rushing into explanations.'
            ],
            insights: [
              'Verbal reassurance lowers uncertainty for you faster than anything else.',
              'A calm shared rhythm helps restore the feeling of being on the same team.',
              'Warm touch can interrupt a tense spiral without needing many words.'
            ]
          },
          ll_4: {
            prompt: 'How do you most naturally express love yourself?',
            options: [
              'Through practical help, organizing, and caring actions.',
              'Through honest compliments, encouragement, and thoughtful tokens.',
              'Through quality time, cuddling, and full presence.'
            ],
            insights: [
              'We often give love in the way we want to receive it — asking your partner unlocks even more closeness.',
              'Spoken appreciation builds an emotional reserve for harder days.',
              'Protected quality time is one of the strongest relationship buffers.'
            ]
          }
        }
      },
      comm_reflex: {
        title: 'Communication Reflex',
        desc: 'Practice non-blaming I-statements and calm boundaries in everyday moments.',
        questions: {
          cr_1: {
            prompt: 'Your partner checks their phone for the third time while you talk. Which reply builds a bridge?',
            options: [
              '"You never care about what I say, you only stare at your phone."',
              '"This talk matters to me, and it would mean a lot if we put phones aside for 10 minutes."',
              'I stop talking and stay silent for the rest of the evening.'
            ],
            insights: [
              'Words like "never" and "always" trigger defensiveness — try framing a present request instead.',
              'Clear I-statement: you named your need without blame, making it easy to reconnect.',
              'Silent withdrawal protects briefly, yet lets tension build underneath.'
            ]
          },
          cr_2: {
            prompt: 'You feel heat rising in the middle of an argument. What is the strongest move?',
            options: [
              'Speak louder and get everything out while it is still fresh.',
              'Give in just to end it, while boiling silently inside.',
              '"I am too tense right now; let us take 15 minutes and come back calmly."'
            ],
            insights: [
              'When heart rate spikes, the brain enters defense mode and problem-solving drops.',
              'Surface peace built on swallowed frustration usually returns louder later.',
              'A time-boxed pause is the strongest de-escalator because it promises a calm return.'
            ]
          },
          cr_3: {
            prompt: 'Your partner says a remark of yours hurt them. What is your best first response?',
            options: [
              '"I am sorry that hurt you — tell me how it landed for you."',
              '"Do not take it so personally, I was only joking."',
              '"Well, last week you said something much worse."'
            ],
            insights: [
              'Acknowledging the impact immediately lowers tension even when hurt was unintended.',
              'Defending intent before hearing feelings often lands as dismissal.',
              'Bringing up past grievances shifts focus away from healing the present moment.'
            ]
          },
          cr_4: {
            prompt: 'You need quiet alone time to recharge. Which phrasing is clearest?',
            options: [
              '"Just leave me alone, I am fed up with everything."',
              '"I am really tired today; I need 30 quiet minutes and then I would love to have dinner together."',
              'Walk into another room without saying a word.'
            ],
            insights: [
              'Abrupt pushback often hides simple exhaustion — naming fatigue keeps warmth intact.',
              'Healthy boundary: you stated your need, the timeframe, and your wish to reconnect.',
              'A short heads-up prevents your partner from assuming you are angry with them.'
            ]
          }
        }
      },
      self_growth: {
        title: 'Boundaries and Inner Balance',
        desc: 'Build self-awareness so you stay calm, grounded, and authentic under pressure.',
        questions: {
          sg_1: {
            prompt: 'Someone asks for a favor when you truly have no capacity today. What is the healthiest reply?',
            options: [
              '"I cannot fit it in today, but I would be glad to help tomorrow afternoon."',
              'Say yes anyway, then spend the evening resenting it.',
              'Invent a long list of excuses so they will not be upset.'
            ],
            insights: [
              'A kind, clear no protects your energy and keeps your yes trustworthy.',
              'Overriding your own limits fuels quiet burnout and hidden resentment.',
              'A brief, honest answer usually earns more respect than over-explaining.'
            ]
          },
          sg_2: {
            prompt: 'You made a mistake on something important. Which inner voice moves you forward?',
            options: [
              '"I always mess everything up."',
              '"Honestly it was the circumstances, not my fault."',
              '"That did not go as planned — what can I learn for next time?"'
            ],
            insights: [
              'Global self-criticism freezes action — separate one mistake from your worth.',
              'Blaming circumstances feels easier briefly, yet takes away your power to grow.',
              'A growth mindset turns mistakes into data without shame.'
            ]
          },
          sg_3: {
            prompt: 'What helps most when your thoughts race at night?',
            options: [
              'Scroll on my phone for another hour to distract myself.',
              'Write down 3 things that went well today and 1 step for tomorrow, then rest.',
              'Keep replaying every detail until I pass out from exhaustion.'
            ],
            insights: [
              'Late-night scrolling tends to stimulate the nervous system rather than settle it.',
              'Putting thoughts onto paper or into your mirror closes open mental loops.',
              'A short breathing cycle or quick journal note breaks rumination fast.'
            ]
          },
          sg_4: {
            prompt: 'What is your earliest personal signal that it is time to slow down?',
            options: [
              'Getting impatient over tiny things and feeling tightness in my shoulders.',
              'I only notice once my battery is completely empty.',
              'Usually people around me point out that I seem tense.'
            ],
            insights: [
              'Spotting early physical and emotional cues is one of the best self-care superpowers.',
              'A 1-minute daily emotion thermometer check helps you refuel before burnout.',
              'Gentle feedback from loved ones is a helpful early warning light.'
            ]
          }
        }
      },
      couple_sync: {
        title: 'Couple Mirror Quiz',
        desc: 'Play together or take turns: uncover your shared rhythm and your partner’s perspective.',
        questions: {
          cs_1: {
            prompt: 'Which shared weekend plan would recharge both of you most right now?',
            options: [
              'A quiet walk in nature with phones tucked away.',
              'Cooking together, laughing, and playing a board game at home.',
              'Exploring a cozy cafe, movie, or new spot together.'
            ],
            insights: [
              'Compare your choices — you just created your next easy date plan together.',
              'Playful evenings at home build deep closeness with very little stress.',
              'Small doses of shared novelty keep relationship energy fresh.'
            ]
          },
          cs_2: {
            prompt: 'Where are you two strongest as a team?',
            options: [
              'Standing side by side and having each other’s back in tough moments.',
              'Our shared humor and making each other laugh.',
              'Being able to talk honestly about what is really going on inside.'
            ],
            insights: [
              'Reliability is the foundation of emotional safety — tell your partner this today.',
              'Shared humor is one of the quickest ways to release everyday tension.',
              'Open, safe dialogue helps couples navigate almost any storm.'
            ]
          },
          cs_3: {
            prompt: 'Which small daily habit would strengthen your bond this week?',
            options: [
              '5 minutes each evening: "What was the best part of your day?"',
              'A calm 20-second hug when reuniting, without rushing.',
              'One phone-free dinner or walk together each week.'
            ],
            insights: [
              'Small daily rituals matter more for long-term happiness than rare grand gestures.',
              'A 20-second hug helps calm stress physiology naturally.',
              'Protecting shared time on the calendar shields your bond from daily rush.'
            ]
          },
          cs_4: {
            prompt: 'What do you wish your partner knew about you more often?',
            options: [
              'That I still love and value them even when I am tired or quiet.',
              'What I truly hope for without making them guess.',
              'How grateful I am for the small things they do for me.'
            ],
            insights: [
              'Sharing one honest sentence tonight can lift invisible weight for both of you.',
              'Voicing your needs is not selfish — it hands your partner a clear map.',
              'Spoken gratitude immediately warms the emotional climate between you.'
            ]
          }
        }
      },
      daily_rituals: {
        title: 'Daily Rituals and Shared Rhythm',
        desc: 'Keep closeness alive even during busy weeks through small, energizing habits.',
        questions: {
          dr_1: {
            prompt: 'How do you love starting shared mornings most?',
            options: [
              'A brief coffee or tea together before the daily rush begins.',
              'A warm hug and encouraging goodbye at the door.',
              'Quiet space to get ready, followed by a thoughtful mid-morning text.'
            ],
            insights: [
              'Five quiet minutes together at the start of the day anchors the entire day.',
              'An intentional goodbye is a tiny yet remarkably strong relationship anchor.',
              'Morning space paired with a daytime check-in honors both autonomy and bonding.'
            ]
          },
          dr_2: {
            prompt: 'When you are both completely exhausted in the evening, what works best?',
            options: [
              'Cuddling up to watch something light with zero heavy topics.',
              'Spending 10 minutes sharing what felt hard today, then resting.',
              'Agreeing early that tonight is a quiet, low-energy recharge night.'
            ],
            insights: [
              'Pressure-free rest side by side still nourishes the relationship.',
              'A short evening check-in stops unspoken stress from stacking up.',
              'Naming exhaustion openly prevents unnecessary misunderstandings.'
            ]
          },
          dr_3: {
            prompt: 'What makes a shared weekend truly memorable for you?',
            options: [
              'Having at least half a day completely spontaneous and unscheduled.',
              'Planning one fun experience in advance that we both look forward to.',
              'Balancing shared quality time with a pocket of personal recharge time.'
            ],
            insights: [
              'Playful spontaneity brings fresh air into everyday routines.',
              'Shared anticipation is joy in itself — planning together already connects you.',
              'Balancing togetherness and personal space keeps energy vibrant long-term.'
            ]
          },
          dr_4: {
            prompt: 'Which playful habit would you love to try this week?',
            options: [
              'Drawing 1 shared couple challenge card together each week.',
              'A 10-minute Sunday check-in: "What felt great this week?"',
              'One phone-free evening walk together just to talk.'
            ],
            insights: [
              'Playfulness is one of the strongest antidotes to routine fatigue.',
              'A weekly tune-up catches tiny tensions before they grow.',
              'Walking side by side makes honest conversation feel effortless.'
            ]
          }
        }
      },
      trust_repair: {
        title: 'Trust, Safety and Fresh Starts',
        desc: 'Build emotional safety through kept promises, calm reassurance, and genuine repair.',
        questions: {
          tr_1: {
            prompt: 'You forgot a small promise you made to your partner. What rebuilds trust fastest?',
            options: [
              '"You are right, I dropped the ball — I am sorry, and here is when I will make it right."',
              '"I had so much going on, I do not know why this is such a big deal."',
              'Hope they do not notice and avoid mentioning it.'
            ],
            insights: [
              'Excuse-free ownership paired with follow-through often leaves trust even stronger.',
              'Defensiveness minimizes disappointment and stretches out the tension.',
              'Silence breeds uncertainty — simple honesty heals much faster.'
            ]
          },
          tr_2: {
            prompt: 'A sudden wave of insecurity or jealousy hits you. What is the clearest move?',
            options: [
              'Interrogate and push until I feel reassured.',
              '"I am feeling a little insecure right now and could really use some reassurance from you."',
              'Go cold and distant, hoping they guess what is wrong.'
            ],
            insights: [
              'Interrogation builds walls even when your real wish is closeness.',
              'A vulnerable, honest request invites warmth and care right away.',
              'Cold distance often reads as anger rather than hurt.'
            ]
          },
          tr_3: {
            prompt: 'What makes an apology truly land after a tough argument?',
            options: [
              '"I am sorry, but you provoked me too."',
              '"Fine, I am sorry, let us just forget it."',
              '"I am sorry that hurt you — next time I will pause first and speak more calmly."'
            ],
            insights: [
              'Adding "but" usually erases the apology that came before it.',
              'Rushing past the moment leaves feelings unheard.',
              'A real apology owns the impact and points to a safer next step.'
            ]
          },
          tr_4: {
            prompt: 'What creates the deepest long-term emotional safety for you?',
            options: [
              'Knowing we can talk through tough topics without turning against each other.',
              'Never having a single disagreement.',
              'Always holding the exact same opinion on everything.'
            ],
            insights: [
              'True emotional safety means turning differences into teamwork.',
              'Zero conflict is a myth — a strong repair culture is the real safety net.',
              'Two distinct perspectives enrich a couple when met with mutual respect.'
            ]
          }
        }
      }
    },
    boardUi: {
      title: 'Shared Path — Couple Board Game',
      subtitle: 'Take turns rolling the dice (Partner A and Partner B), complete the tile card, and earn shared points!',
      rollBtn: 'Roll the dice',
      completeTurnBtn: 'Task completed (claim points)',
      switchPlayerHint: 'Active player',
      lapLabel: 'Shared laps',
      turnsLabel: 'Completed turns',
      lastRollLabel: 'Last roll',
      lapBonusMsg: 'Shared lap completed! +50 bonus couple points!',
      tileTypes: {
        start: 'Start tile',
        quiz: 'Quick quiz tile',
        question: 'Honest question',
        challenge: 'Shared challenge',
        knowledge: 'Insight tip',
        bonus: 'Bonus tile'
      },
      tiles: {
        t0: { title: 'Shared Start', body: 'Tell each other in one sentence why it feels good to play together today.' },
        t1: { title: 'Grateful Moment', body: 'Name one small thing from the last 3 days that you appreciate about your partner.' },
        t2: { title: 'How Well Do You Know Me?', body: 'Guess your partner’s favorite way to unwind after a long week, then check!' },
        t3: { title: '20-Second Hug', body: 'Pause for a calm 20-second hug and take one slow breath together.' },
        t4: { title: 'NVC Golden Tip', body: 'Tip: Swap "You always..." for "Right now I feel..., and it would help me if..."' },
        t5: { title: 'Inner Strength', body: 'Share one quality you genuinely admire in your partner.' },
        t6: { title: 'Shared Bonus +30 XP', body: 'Pick one easy mini-plan together for the next 7 days (walk, movie, cooking, or coffee).' },
        t7: { title: 'Eye Contact Challenge', body: 'Share 15 seconds of warm, silent eye contact with a smile, then share how it felt.' },
        t8: { title: 'Quick Quiz: Love Language', body: 'Which would recharge your partner fastest today: a compliment, a hug, or a walk? Guess and ask!' },
        t9: { title: '90-Second Rule', body: 'Tip: The chemical wave of an emotional spike lasts around 90 seconds — pausing lets clarity return.' },
        t10: { title: 'Wish Card', body: 'What is one small gesture you would love from your partner this week?' },
        t11: { title: 'Three Quick Compliments', body: 'Name 3 things in 30 seconds that you love about being with your partner.' },
        t12: { title: 'Harmony Bonus +30 XP', body: 'Celebrate your teamwork: what was one of your best shared decisions this year?' },
        t13: { title: 'Quick Quiz: Recharge', body: 'Guess what your partner would enjoy most on a free Saturday morning!' },
        t14: { title: 'Emotional Bank Account', body: 'Tip: Resilient couples average 5 positive moments for every 1 tough moment — tiny kindnesses add up.' },
        t15: { title: 'Next Shared Goal', body: 'Choose one playful shared goal for next month that you will celebrate together.' }
      }
    },
    goalsUi: {
      title: 'Goals and Quests',
      subtitle: 'Complete daily and shared goals for points — many unlock automatically as you use the app.',
      markDoneBtn: 'Mark complete',
      doneBadge: 'Completed',
      progressLabel: 'Completed goals'
    },
    goals: {
      goal_first_quiz: {
        title: 'First self-discovery quiz',
        desc: 'Complete at least 1 self-discovery or couple quiz on the Play tab.'
      },
      goal_board_turn: {
        title: 'First Shared Path move',
        desc: 'Roll the dice and complete 1 task card on the couple board game.'
      },
      goal_partner_appreciation: {
        title: 'Daily partner appreciation',
        desc: 'Share one specific, honest compliment with your partner today, then check it off.'
      },
      goal_30s_helper: {
        title: '30-second mindful pause',
        desc: 'Use the 30-second helper ritual in Flash Mirror (Slow Down or Say It Calmly).'
      },
      goal_mirror_session: {
        title: 'Complete a Mirror session',
        desc: 'Finish any reflection room and review your Pattern Map.'
      },
      goal_knowledge_card: {
        title: 'Read an insight card',
        desc: 'Read at least 1 self-discovery card in the Library tab.'
      }
    },
    knowledgeUi: {
      title: 'Self-Discovery and Relationship Library',
      subtitle: 'Practical psychology and communication tools with 3-step micro-exercises, available offline.',
      readBtn: 'Mark as read (+15 XP)',
      readBadge: 'Read',
      stepsHeading: 'Quick practice (3 steps)',
      categories: {
        all: 'All',
        communication: 'Communication',
        connection: 'Connection',
        self: 'Self-Growth',
        calm: 'Calm Down'
      }
    },
    knowledge: {
      k_emk: {
        title: '4 Steps of Nonviolent Communication (NVC)',
        summary: 'A blame-free dialogue structure: observation, feeling, need, and a concrete doable request.',
        steps: [
          'State the observable fact without judgment ("When you arrived later without texting...").',
          'Name your own feeling and need ("...I felt worried because predictability matters to me.").',
          'Make a small positive request ("Could you send a quick note if you are more than 15 minutes late?").'
        ]
      },
      k_i_statement: {
        title: 'The I-Statement Formula',
        summary: 'Sentences starting with "You always..." trigger defense; "Right now I feel..." invites connection.',
        steps: [
          'Start with your own experience: "Right now I am experiencing..."',
          'Drop "never" and "always" generalizations.',
          'Close with teamwork: "How could we make this easier together?"'
        ]
      },
      k_love_languages: {
        title: 'The 5 Love Languages in Practice',
        summary: 'Words of affirmation, quality time, thoughtful gifts, acts of service, and physical touch.',
        steps: [
          'Notice what your partner misses most — it often points straight to their main love language.',
          'Ask each other: "Which 2 gestures make you feel most valued?"',
          'Try 1 small gesture today in your partner’s language, even if it is not your default.'
        ]
      },
      k_emotional_bank: {
        title: 'Emotional Bank Account (5:1 Ratio)',
        summary: 'Research shows thriving couples balance every 1 hard moment with at least 5 small positive interactions.',
        steps: [
          'Spot tiny bids for connection (a remark, a joke, a glance).',
          'Turn toward them with brief warmth instead of brushing past.',
          'Share 1 specific thank-you at the end of the day.'
        ]
      },
      k_attachment: {
        title: 'Attachment Patterns at a Glance',
        summary: 'Under stress, one person moves closer for reassurance while another steps back for space. Both seek safety.',
        steps: [
          'Notice whether stress makes you want to talk immediately or go quiet first.',
          'Share in a calm moment what helps each of you feel safe during conflict.',
          'Use Flash Mirror’s per-partner 30-second helper mode (Slow Down / Say It Calmly).'
        ]
      },
      k_boundaries: {
        title: 'Healthy Boundaries Without Guilt',
        summary: 'A boundary is not a wall against someone — it is a clear guide for sustainable closeness.',
        steps: [
          'Keep your message brief, warm, and steady.',
          'Offer an alternative if you wish ("Not today, but tomorrow afternoon works.").',
          'Respect your partner’s no just as warmly — that builds mutual trust.'
        ]
      },
      k_90sec_wave: {
        title: 'The 90-Second Emotional Wave',
        summary: 'The physiological surge of a strong emotional spike lasts about 90 seconds if we do not refuel it.',
        steps: [
          'Notice the body cue early (fast pulse, tight jaw, shallow breath).',
          'Start the 30-second breathing ring: 4s in, 4s hold, 6s out.',
          'Respond only after the wave settles so your calmest self leads.'
        ]
      },
      k_repair_attempt: {
        title: 'Repair Attempts Mid-Argument',
        summary: 'Strong couples are not conflict-free — they use small gentle phrases that bring the team back together.',
        steps: [
          'Use a softening line: "We are on the same side, let us restart calmly."',
          'When your partner offers a small peace gesture, accept it rather than pushing it away.',
          'Close with 1 tiny shared step for the next 24 hours.'
        ]
      },
      k_active_listening: {
        title: '3 Keys of Active Listening',
        summary: 'When your partner opens up, they often want to feel truly heard before hearing solutions.',
        steps: [
          'Set phones aside and give 3 minutes of undivided presence.',
          'Reflect back briefly: "If I hear you right, what feels heavy here is..."',
          'Ask: "Would you like me to just listen right now, or brainstorm together?"'
        ]
      },
      k_shared_vision: {
        title: 'Shared Dreams and Vision',
        summary: 'Beyond daily chores, shared future milestones keep warmth, teamwork, and excitement alive.',
        steps: [
          'List 3 small shared experiences you both want to enjoy this year.',
          'Pick 1 and add it to your Custom Shared Goals.',
          'Celebrate together when you check it off.'
        ]
      }
    },
    challenges: {
      heading: 'Daily Couple Challenge Card',
      subtitle: 'Draw a playful shared activity with one tap and earn bonus couple points together.',
      drawBtn: 'Draw new card',
      completeBtn: 'We completed it',
      completedLabel: 'Completed challenges',
      cards: {
        ch_1: { title: '5-Minute Gratitude Round', body: 'Take turns sharing 2 small things you appreciated about each other today.' },
        ch_2: { title: 'Favorite Shared Memory', body: 'Relive one of your funniest or warmest shared moments together in 2 minutes.' },
        ch_3: { title: 'Song Exchange', body: 'Send each other 1 song that reminds you of us or today’s mood and listen together.' },
        ch_4: { title: '20-Second Quiet Hug', body: 'Pause the daily rush for a calm 20-second hug and one slow shared exhale.' },
        ch_5: { title: 'Secret Compliment', body: 'Send your partner one specific, genuine compliment about what you admired in them this week.' },
        ch_6: { title: 'Perspective Guess', body: 'Guess what your partner would pick if you had 1 completely free hour tonight.' },
        ch_7: { title: 'Mini Date Planner', body: 'Take 3 minutes to invent a fun, zero-cost or simple weekend plan together.' },
        ch_8: { title: '30 Phone-Free Minutes', body: 'Put both phones away for 30 minutes over tea, cooking, or relaxed conversation.' },
        ch_9: { title: 'Wish Swap', body: 'Each share 1 small, easy-to-grant wish for the next 48 hours.' },
        ch_10: { title: 'Strength Mirror', body: 'Tell your partner about one moment in the last month when you felt genuinely proud of them.' },
        ch_11: { title: 'Laugh Challenge', body: 'Share a recent harmless blunder or funny story you can both laugh about today.' },
        ch_12: { title: 'Pick a Monthly Goal', body: 'Choose one exciting shared goal for the next 30 days and add it to Custom Goals.' }
      }
    },
    customGoalsUi: {
      heading: 'Custom Shared and Personal Goals',
      subtitle: 'Add your own achievable goals (such as a weekly walk, date night, or calm pause) with chosen XP.',
      placeholder: 'Example: Friday evening cooking together without phones...',
      xpLabel: 'Points',
      addBtn: 'Add goal',
      emptyText: 'No custom goals yet — add your first one above and earn points together.',
      doneBadge: 'Completed',
      deleteBtn: 'Delete'
    }
  },

  homeHero: {
    greetingPrefix: 'Welcome back',
    subtitle: 'Pick a calm reflection room or jump into playful quizzes and your shared couple board game.',
    quickFlashBtn: 'Start Flash Mirror',
    quickPlayBtn: 'Play and Quizzes',
    skinBtnLabel: 'Switch skin',
    stepsUnit: 'steps'
  }
};
