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
  }
};
