// The app dark component colors. The library dark theme paints components in its
// own palette; these values keep the colors the app dark theme has used.
export const DARK_COMPONENT_COLORS = {
  components: {
    actionIconButton: {
      variants: {
        primary: {
          normal: { bgColor: '#f6f6f6', textColor: '#121212' },
          hover: { bgColor: '#cacaca' },
          active: { bgColor: '#f6f6f6' },
          disabled: { bgColor: '#3a3a3a', textColor: '#5a5a5a' },
        },
        secondary: {
          normal: { bgColor: '#80dbff', textColor: '#121212' },
          hover: { bgColor: '#00587d' },
          active: { bgColor: '#80dbff' },
          disabled: { bgColor: '#3a3a3a', textColor: '#5a5a5a' },
        },
      },
    },
    appSelectionMenu: {
      trigger: {
        toggleStates: {
          on: {
            normal: {
              bgColor: '#404040',
              borderColor: '#404040',
              textColor: '#dbdbdb',
            },
          },
          off: {
            normal: { textColor: '#dbdbdb' },
            hover: {
              bgColor: '#000000',
              borderColor: '#404040',
              textColor: '#dbdbdb',
            },
          },
        },
      },
      item: { label: { color: '#dbdbdb' } },
    },
    appBar: {
      separator: '1px solid #3a3a3a',
      boxShadow: '0px 1px 0px 0px #3a3a3a',
      variants: {
        default: {
          bgColor: '#121212',
          color: '#dbdbdb',
          userNameColor: '#dbdbdb',
          accountNameColor: '#dbdbdb',
        },
        alert: {
          bgColor: '#b96b6b',
          color: '#ffffff',
          userNameColor: '#ffffff',
          accountNameColor: '#ffffff',
        },
      },
    },
    badge: {
      variants: {
        white: {
          backgroundColor: '#121212',
          color: '#cacaca',
          borderColor: '#3a3a3a',
          iconColor: 'inherit',
        },
        light: {
          backgroundColor: '#1a1a1a',
          color: '#cacaca',
          borderColor: '#3a3a3a',
          iconColor: 'inherit',
        },
        default: {
          backgroundColor: '#000000',
          color: '#cacaca',
          borderColor: '#4a4a4a',
          iconColor: 'inherit',
        },
        informative: {
          backgroundColor: '#2e2e2e',
          color: '#f6f6f6',
          borderColor: '#00587d',
          iconColor: 'inherit',
        },
        success: {
          backgroundColor: '#12281f',
          color: '#bde8d7',
          borderColor: '#3a8365',
          iconColor: '#8cd7b9',
        },
        notice: {
          backgroundColor: '#170e2c',
          color: '#c8b5f2',
          borderColor: '#2f1c59',
          iconColor: '#9e7ee8',
        },
        danger: {
          backgroundColor: '#4a2a2a',
          color: '#e68a8a',
          borderColor: '#6a3a3a',
          iconColor: '#d17b7b',
        },
        attention: {
          backgroundColor: '#3c2a14',
          color: '#e7c05a',
          borderColor: '#7a5d29',
          iconColor: '#c79a4b',
        },
        upsell: {
          backgroundColor: '#13010B',
          color: '#D90B78',
          borderColor: '#570430',
        },
        disabled: {
          backgroundColor: '#1a1a1a',
          color: '#4a4a4a',
          borderColor: '#000000',
          iconColor: '#4a4a4a',
        },
      },
    },
    boxSelectionGroup: {
      item: {
        states: {
          default: {
            normal: {
              bgColor: '#121212',
              borderColor: '#5a5a5a',
              textColor: '#dbdbdb',
              iconColor: '#cacaca',
            },
            hover: {
              bgColor: '#121212',
              borderColor: '#7547de',
              markerColor: '#7547de',
              textColor: '#dbdbdb',
              iconColor: '#cacaca',
            },
            disabled: { borderColor: '#4a4a4a' },
          },
          checked: {
            normal: {
              bgColor: '#121212',
              borderColor: '#00587d',
              markerColor: '#00587d',
              textColor: '#dbdbdb',
              iconColor: '#cacaca',
            },
            disabled: {
              bgColor: '#1a1a1a',
              borderColor: '#4a4a4a',
              markerColor: '#4a4a4a',
            },
          },
        },
      },
    },
    breadcrumbs: {
      link: {
        states: {
          normal: { textColor: '#5c707a' },
          hover: { textColor: '#091a23' },
          active: { textColor: '#091a23' },
          disabled: { textColor: '#8a99a0' },
        },
      },
      current: { textColor: '#091a23' },
      separator: { textColor: '#5c707a' },
    },
    button: {
      variants: {
        primary: {
          normal: {
            bgColor: '#ffffff',
            borderColor: '#ffffff',
            textColor: '#121212',
          },
          hover: {
            bgColor: '#f4f5f6',
            borderColor: '#f4f5f6',
            textColor: '#121212',
          },
          active: {
            bgColor: '#e8ebec',
            borderColor: '#e8ebec',
            textColor: '#121212',
          },
          disabled: {
            bgColor: '#2e2e2e',
            borderColor: '#121212',
            textColor: '#5a5a5a',
          },
        },
        destructive: {
          normal: {
            bgColor: '#b96b6b',
            borderColor: '#b96b6b',
            textColor: '#f7f7f7',
          },
          hover: {
            bgColor: '#8a4a4a',
            borderColor: '#8a4a4a',
            textColor: '#f7f7f7',
          },
          active: {
            bgColor: '#d17b7b',
            borderColor: '#d17b7b',
            textColor: '#f7f7f7',
          },
          disabled: {
            bgColor: '#2e2e2e',
            borderColor: '#121212',
            textColor: '#5a5a5a',
          },
        },
        'secondary-fill': {
          normal: {
            bgColor: '#00587d',
            borderColor: '#00587d',
            textColor: '#f7f7f7',
          },
          hover: {
            bgColor: '#163341',
            borderColor: '#163341',
            textColor: '#f7f7f7',
          },
          active: {
            bgColor: '#002f47',
            borderColor: '#002f47',
            textColor: '#f7f7f7',
          },
          disabled: {
            bgColor: '#2e2e2e',
            borderColor: '#121212',
            textColor: '#5a5a5a',
          },
        },
        'secondary-invert': {
          normal: {
            bgColor: '#002f47',
            borderColor: '#002f47',
            textColor: '#80dbff',
          },
          hover: {
            bgColor: '#091a23',
            borderColor: '#00000000',
            textColor: '#002f47',
          },
          active: {
            bgColor: '#002f47',
            borderColor: '#002f47',
            textColor: '#40a5cd',
          },
          disabled: {
            bgColor: '#2e2e2e',
            borderColor: '#121212',
            textColor: '#5a5a5a',
          },
        },
        'secondary-ghost': {
          normal: { borderColor: '#cacaca', textColor: '#cacaca' },
          hover: { borderColor: '#3a3a3a', textColor: '#3a3a3a' },
          active: { borderColor: '#e8ebec', textColor: '#e8ebec' },
          disabled: { borderColor: '#5a5a5a', textColor: '#5a5a5a' },
        },
        upsell: {
          normal: { textColor: '#121212' },
          disabled: {
            bgColor: '#121212',
            borderColor: '#1a1a1a',
            textColor: '#3a3a3a',
          },
        },
        'upsell-invert': {
          disabled: {
            bgColor: '#121212',
            borderColor: '#1a1a1a',
            textColor: '#3a3a3a',
          },
        },
        'upsell-ghost': {
          disabled: { borderColor: '#1a1a1a', textColor: '#3a3a3a' },
        },
      },
    },
    buttonGroup: {
      border: '1px solid #5a5a5a',
      button: {
        toggleStates: {
          on: {
            normal: {
              bgColor: '#80dbff',
              textColor: '#121212',
              borderColor: '#80dbff',
            },
            hover: {
              bgColor: '#80dbff',
              textColor: '#121212',
              borderColor: '#80dbff',
            },
            active: {
              bgColor: '#80dbff',
              textColor: '#121212',
              borderColor: '#80dbff',
            },
            disabled: {
              bgColor: '#3a3a3a',
              textColor: '#5a5a5a',
              borderColor: '#3a3a3a',
            },
          },
          off: {
            normal: {
              bgColor: '#121212',
              textColor: '#cacaca',
              borderColor: '#121212',
            },
            hover: {
              bgColor: '#3a3a3a',
              textColor: '#cacaca',
              borderColor: '#3a3a3a',
            },
            active: {
              bgColor: '#3a3a3a',
              textColor: '#cacaca',
              borderColor: '#3a3a3a',
            },
            disabled: {
              bgColor: '#000000',
              textColor: '#4a4a4a',
              borderColor: '#000000',
            },
          },
        },
      },
    },
    card: {
      variants: { primary: { bgColor: '#121212', borderColor: '#5a5a5a' } },
    },
    checkbox: {
      variants: {
        primary: {
          on: {
            normal: {
              bgColor: '#80dbff',
              iconColor: '#121212',
              textColor: '#f6f6f6',
            },
            disabled: {
              bgColor: '#5a5a5a',
              iconColor: '#121212',
              textColor: '#5a5a5a',
            },
          },
          off: {
            normal: {
              bgColor: '#121212',
              borderColor: '#f6f6f6',
              textColor: '#dbdbdb',
            },
            disabled: {
              bgColor: '#121212',
              borderColor: '#5a5a5a',
              textColor: '#5a5a5a',
            },
          },
        },
        danger: {
          on: {
            normal: {
              bgColor: '#b96b6b',
              iconColor: '#121212',
              textColor: '#b96b6b',
            },
            disabled: {
              bgColor: '#6a3a3a',
              iconColor: '#121212',
              textColor: '#6a3a3a',
            },
          },
          off: {
            normal: {
              bgColor: '#121212',
              borderColor: '#b96b6b',
              textColor: '#b96b6b',
            },
            disabled: {
              bgColor: '#121212',
              borderColor: '#6a3a3a',
              textColor: '#6a3a3a',
            },
          },
        },
      },
    },
    chip: {
      variant: {
        regular: {
          normal: { bgColor: '#e8ebec', textColor: '#091a23' },
          disabled: { bgColor: '#e8ebec', textColor: '#8a99a0' },
        },
        flat: {
          normal: { bgColor: '#e8ebec', textColor: '#8a99a0' },
          disabled: { bgColor: '#e8ebec', textColor: '#5c707a' },
        },
      },
      closeButton: {
        variant: { regular: { color: '#091a23' }, flat: { color: '#5a5a5a' } },
      },
    },
    chipList: {
      popupList: {
        bgColor: '#1a1a1a',
        color: '#cacaca',
        disabledColor: '#4a4a4a',
      },
    },
    countryFlag: { borderColor: '#4a4a4a' },
    drawer: {
      shadow: '0 0 0.5px 1px #3a3a3a, -8px 0 16px 0 #121212',
      bgColor: '#1a1a1a',
      header: { closeIconColor: '#dbdbdb', textColor: '#dbdbdb' },
      description: { textColor: '#dbdbdb' },
      footer: { border: '1px solid #ffffff' },
      overlay: { bgColor: 'rgba(26,26,26, 0.8)' },
    },
    filters: {
      chipList: { border: '1px solid #3a3a3a' },
      filtersBar: {
        separator: { color: '#3a3a3a' },
        trigger: { on: { color: '#f6f6f6' }, off: { color: '#dbdbdb' } },
      },
    },
    formField: { additionalText: { error: { textColor: '#b96b6b' } } },
    highlightedIcon: {
      variants: {
        primary: { background: '#002f47', text: '#80dbff' },
        secondary: { background: '#163341', text: '#8a99a0' },
        informative: { background: '#002f47', text: '#40a5cd' },
        notice: { background: '#170e2c', text: '#7547de' },
        success: { background: '#12281f', text: '#5bc69b' },
        attention: { background: '#3c2a14', text: '#a47e3a' },
        error: { background: '#4a2a2a', text: '#b96b6b' },
        neutral: { background: '#3a3a3a', text: '#cacaca' },
      },
    },
    iconButton: {
      states: {
        normal: { textColor: '#f6f6f6' },
        hover: { bgColor: '#000000', textColor: '#f6f6f6' },
        active: { bgColor: '#3a3a3a', textColor: '#f6f6f6' },
        disabled: { textColor: '#4a4a4a' },
      },
    },
    input: {
      resetButton: { iconColor: '#dbdbdb' },
      indicator: {
        errorTooltipTextColor: '#b96b6b',
        errorIconColor: '#b96b6b',
        successIconColor: '#5bc69b',
      },
      placeholder: { textColor: '#5a5a5a' },
      states: {
        normal: {
          bgColor: '#121212',
          textColor: '#dbdbdb',
          borderColor: '#5a5a5a',
        },
        focused: { borderColor: '#40a5cd' },
        success: { borderColor: '#5bc69b' },
        error: { borderColor: '#b96b6b' },
        disabled: {
          bgColor: '#1a1a1a',
          textColor: '#5a5a5a',
          borderColor: '#3a3a3a',
        },
        readonly: { textColor: '#dbdbdb' },
      },
      search: { iconColor: '#cacaca', resetButton: { iconColor: '#dbdbdb' } },
      counter: { valueLabel: { textColor: '#cacaca' } },
      additionalText: {
        normal: { textColor: '#5a5a5a' },
        error: { textColor: '#b96b6b' },
      },
    },
    keyValueList: {
      container: {
        backgroundColor: '#121212',
        boxShadow: '0px 0px 0px 1px #5a5a5a',
      },
      headerRow: { bgColor: '#121212', separator: { color: '#3a3a3a' } },
      headerCell: { color: '#dbdbdb', separator: { color: '#3a3a3a' } },
      bodyCell: { color: '#cacaca' },
    },
    label: {
      state: {
        normal: { textColor: '#dbdbdb' },
        readonly: { textColor: '#cacaca' },
      },
      infoIcon: { iconColor: '#cacaca' },
      optional: { textColor: '#5a5a5a' },
      required: { textColor: '#b96b6b' },
    },
    layouts: { flexDivider: { color: '#3a3a3a' } },
    link: {
      variants: {
        block: {
          states: {
            normal: { textColor: '#40a5cd' },
            hover: { bgColor: '#002f47', textColor: '#40a5cd' },
            active: { bgColor: '#80dbff', textColor: '#40a5cd' },
            disabled: { textColor: '#f6f6f6' },
          },
        },
        inline: {
          states: {
            normal: { textColor: '#40a5cd' },
            hover: { textColor: '#002f47' },
            active: { textColor: '#40a5cd' },
            disabled: { textColor: '#f6f6f6' },
          },
        },
      },
    },
    loader: {
      variants: {
        regular: { bgColor: '#002f47', color: '#f6f6f6', textColor: '#cacaca' },
        pending: { bgColor: '#5a3e1f', color: '#c79a4b', textColor: '#cacaca' },
        inverse: {
          bgColor: 'rgba(255, 255, 255, 0.2)',
          color: '#121212',
          textColor: '#121212',
        },
      },
    },
    menu: {
      dropDown: {
        bgColor: '#1a1a1a',
        shadow: '0 0 0.5px 1px #3a3a3a, 0 0 16px 8px #121212',
        arrow: { shadow: '#3a3a3a 0px 1.5px' },
      },
      separator: { bgColor: '#3a3a3a' },
      label: {
        variants: {
          header: { textColor: '#dbdbdb' },
          sub: { textColor: '#5a5a5a' },
        },
      },
      item: {
        subHead: { textColor: '#dbdbdb' },
        variants: {
          primary: {
            normal: { textColor: '#cacaca' },
            hover: { bgColor: '#000000' },
            selected: { textColor: '#f6f6f6' },
            disabled: { textColor: '#4a4a4a' },
          },
          destructive: {
            normal: { textColor: '#b96b6b' },
            hover: { bgColor: '#4a2a2a' },
            selected: { textColor: '#d17b7b' },
            disabled: { textColor: '#4a4a4a' },
          },
        },
      },
    },
    modal: {
      bgColor: '#121212',
      header: { closeIconColor: '#cacaca', textColor: '#dbdbdb' },
      description: { textColor: '#dbdbdb' },
      body: { textColor: '#cacaca' },
      overlay: { bgColor: 'rgba(0, 0, 0, 0.9)' },
    },
    moreInfoIcon: { iconColor: '#cacaca' },
    popover: {
      bgColor: '#1a1a1a',
      shadow: '0 0 0.5px 1px #3a3a3a, 0 0 16px 8px #121212',
      arrow: { shadow: '#3a3a3a 0px 1.5px' },
    },
    popupCard: {
      closeButton: { iconColor: '#cacaca' },
      header: { textColor: '#dbdbdb' },
      body: { textColor: '#dbdbdb' },
    },
    profileIcon: {
      textColor: '#121212',
      colorGroups: {
        '0': { borderColor: '#dcff1e' },
        '1': { borderColor: '#82ff66' },
        '2': { borderColor: '#80dbff' },
        '3': { borderColor: '#c795e3' },
        '4': { borderColor: '#ff85ec' },
      },
    },
    progressBar: {
      variant: {
        normal: { color: '#404040' },
        danger: { color: '#4a2a2a' },
        attention: { color: '#3c2a14' },
        success: { color: '#12281f' },
      },
      indicator: {
        variant: {
          normal: { color: '#f6f6f6' },
          danger: { color: '#d17b7b' },
          attention: { color: '#c79a4b' },
          success: { color: '#8cd7b9' },
        },
      },
      text: { color: '#dbdbdb' },
    },
    radio: {
      variants: {
        primary: {
          on: {
            normal: {
              bgColor: '#80dbff',
              iconColor: '#121212',
              textColor: '#dbdbdb',
            },
            disabled: {
              bgColor: '#4a4a4a',
              iconColor: '#121212',
              textColor: '#4a4a4a',
            },
          },
          off: {
            normal: {
              bgColor: '#121212',
              borderColor: '#f6f6f6',
              textColor: '#dbdbdb',
            },
            disabled: {
              bgColor: '#121212',
              borderColor: '#4a4a4a',
              textColor: '#4a4a4a',
            },
          },
        },
      },
    },
    searchBar: {
      bgColor: '#121212',
      shadow: '0px 0px 0px 1px #5a5a5a',
      filtersSection: { borderColor: '#3a3a3a' },
      actionsBar: { separator: { color: '#3a3a3a' } },
    },
    section: {
      bgColor: '#121212',
      borderColor: '#5a5a5a',
      header: {
        backgroundColor: '#000000',
        label: { textColor: '#dbdbdb' },
        summaryBar: {
          backgroundColor: '#121212',
          collapsableBackgroundColor: '#1a1a1a',
        },
        categoryValueList: {
          categoryValueChip: {
            categoryTextColor: '#dbdbdb',
            valueTextColor: '#cacaca',
          },
          divider: { backgroundColor: '#4a4a4a' },
          counter: { textColor: '#dbdbdb' },
        },
      },
      separator: { color: '#5a5a5a' },
    },
    select: {
      indicator: {
        errorTooltipTextColor: '#b96b6b',
        errorIconColor: '#b96b6b',
        successIconColor: '#5bc69b',
      },
      placeholder: { textColor: '#5a5a5a' },
      reset: { iconColor: '#5a5a5a' },
      arrow: { iconColor: '#dbdbdb' },
      states: {
        normal: {
          bgColor: '#121212',
          borderColor: '#5a5a5a',
          textColor: '#dbdbdb',
        },
        focused: { borderColor: '#40a5cd' },
        opened: { borderColor: '#40a5cd' },
        success: { borderColor: '#5bc69b' },
        error: { borderColor: '#b96b6b' },
        disabled: {
          bgColor: '#1a1a1a',
          borderColor: '#3a3a3a',
          textColor: '#5a5a5a',
        },
        readonly: { textColor: '#dbdbdb' },
      },
      dropdown: {
        bgColor: '#1a1a1a',
        shadow: '0 0 0.5px 1px #3a3a3a, 0 0 16px 4px #121212',
        footer: { separator: { color: '#3a3a3a' } },
        option: {
          states: {
            normal: { textColor: '#cacaca' },
            highlighted: { bgColor: '#3a3a3a' },
            checked: { textColor: '#f6f6f6' },
            disabled: { textColor: '#5a5a5a' },
          },
        },
      },
    },
    semanticButton: {
      variants: {
        success: {
          primary: {
            normal: {
              bgColor: '#8cd7b9',
              borderColor: '#8cd7b9',
              textColor: '#121212',
            },
            hover: {
              bgColor: '#5bc69b',
              borderColor: '#5bc69b',
              textColor: '#121212',
            },
            active: {
              bgColor: '#bde8d7',
              borderColor: '#bde8d7',
              textColor: '#121212',
            },
            disabled: {
              bgColor: '#3a3a3a',
              borderColor: '#3a3a3a',
              textColor: '#5a5a5a',
            },
          },
          secondary: {
            normal: { borderColor: '#8cd7b9', textColor: '#8cd7b9' },
            hover: {
              bgColor: 'color-mix(in srgb-linear, #bde8d7 6%, transparent)',
              borderColor: '#8cd7b9',
              textColor: '#8cd7b9',
            },
            active: {
              bgColor: 'color-mix(in srgb-linear, #bde8d7 12%, transparent)',
              borderColor: '#8cd7b9',
              textColor: '#8cd7b9',
            },
            disabled: { borderColor: '#4a4a4a', textColor: '#4a4a4a' },
          },
        },
        attention: {
          primary: {
            normal: {
              bgColor: '#c79a4b',
              borderColor: '#c79a4b',
              textColor: '#121212',
            },
            hover: {
              bgColor: '#a47e3a',
              borderColor: '#a47e3a',
              textColor: '#121212',
            },
            active: {
              bgColor: '#e7c05a',
              borderColor: '#e7c05a',
              textColor: '#121212',
            },
            disabled: {
              bgColor: '#3a3a3a',
              borderColor: '#3a3a3a',
              textColor: '#5a5a5a',
            },
          },
          secondary: {
            normal: { borderColor: '#c79a4b', textColor: '#c79a4b' },
            hover: {
              bgColor: 'color-mix(in srgb-linear, #e7c05a 6%, transparent)',
              borderColor: '#c79a4b',
              textColor: '#c79a4b',
            },
            active: {
              bgColor: 'color-mix(in srgb-linear, #e7c05a 12%, transparent)',
              borderColor: '#c79a4b',
              textColor: '#c79a4b',
            },
            disabled: { borderColor: '#4a4a4a', textColor: '#4a4a4a' },
          },
        },
        danger: {
          primary: {
            normal: {
              bgColor: '#d17b7b',
              borderColor: '#d17b7b',
              textColor: '#121212',
            },
            hover: {
              bgColor: '#b96b6b',
              borderColor: '#b96b6b',
              textColor: '#121212',
            },
            active: {
              bgColor: '#e68a8a',
              borderColor: '#e68a8a',
              textColor: '#121212',
            },
            disabled: {
              bgColor: '#3a3a3a',
              borderColor: '#3a3a3a',
              textColor: '#5a5a5a',
            },
          },
          secondary: {
            normal: { borderColor: '#d17b7b', textColor: '#d17b7b' },
            hover: {
              bgColor: 'color-mix(in srgb-linear, #e68a8a 6%, transparent)',
              borderColor: '#d17b7b',
              textColor: '#d17b7b',
            },
            active: {
              bgColor: 'color-mix(in srgb-linear, #e68a8a 12%, transparent)',
              borderColor: '#d17b7b',
              textColor: '#d17b7b',
            },
            disabled: { borderColor: '#4a4a4a', textColor: '#4a4a4a' },
          },
        },
        notice: {
          primary: {
            normal: {
              bgColor: '#9e7ee8',
              borderColor: '#9e7ee8',
              textColor: '#121212',
            },
            hover: { bgColor: '#7547de', borderColor: '#7547de' },
            active: { bgColor: '#c8b5f2', borderColor: '#c8b5f2' },
            disabled: {
              bgColor: '#3a3a3a',
              borderColor: '#3a3a3a',
              textColor: '#5a5a5a',
            },
          },
          secondary: {
            normal: { borderColor: '#9e7ee8', textColor: '#9e7ee8' },
            hover: {
              bgColor: 'color-mix(in srgb-linear, #c8b5f2 6%, transparent)',
              borderColor: '#9e7ee8',
              textColor: '#9e7ee8',
            },
            active: {
              bgColor: 'color-mix(in srgb-linear, #c8b5f2 12%, transparent)',
              borderColor: '#9e7ee8',
              textColor: '#9e7ee8',
            },
            disabled: { borderColor: '#4a4a4a', textColor: '#4a4a4a' },
          },
        },
        informative: {
          primary: {
            normal: {
              bgColor: '#f6f6f6',
              borderColor: '#f6f6f6',
              textColor: '#121212',
            },
            hover: {
              bgColor: '#80dbff',
              borderColor: '#80dbff',
              textColor: '#121212',
            },
            active: {
              bgColor: '#40a5cd',
              borderColor: '#40a5cd',
              textColor: '#121212',
            },
            disabled: {
              bgColor: '#3a3a3a',
              borderColor: '#3a3a3a',
              textColor: '#5a5a5a',
            },
          },
          secondary: {
            normal: { borderColor: '#f6f6f6', textColor: '#f6f6f6' },
            hover: {
              bgColor: 'color-mix(in srgb-linear, #f7f7f7 6%, transparent)',
              borderColor: '#f6f6f6',
              textColor: '#f6f6f6',
            },
            active: {
              bgColor: 'color-mix(in srgb-linear, #f7f7f7 12%, transparent)',
              borderColor: '#f6f6f6',
              textColor: '#f6f6f6',
            },
            disabled: { borderColor: '#4a4a4a', textColor: '#4a4a4a' },
          },
        },
      },
    },
    semanticContainer: {
      variants: {
        informative: {
          bgColor: '#2e2e2e',
          textColor: '#f7f7f7',
          borderColor: '#00587d',
        },
        success: {
          bgColor: '#12281f',
          textColor: '#bde8d7',
          borderColor: '#3a8365',
        },
        notice: {
          bgColor: '#170e2c',
          textColor: '#c8b5f2',
          borderColor: '#52329b',
        },
        danger: {
          bgColor: '#4a2a2a',
          textColor: '#e68a8a',
          borderColor: '#8a4a4a',
        },
        attention: {
          bgColor: '#3c2a14',
          textColor: '#e7c05a',
          borderColor: '#7a5d29',
        },
      },
    },
    semanticIcon: {
      variants: {
        informative: { iconColor: '#f6f6f6' },
        danger: { iconColor: '#d17b7b' },
        attention: { iconColor: '#c79a4b' },
        notice: { iconColor: '#9e7ee8' },
        success: { iconColor: '#8cd7b9' },
      },
    },
    sideBar: {
      bgColor: '#121212',
      borderRight: '1px solid #404040',
      divider: { color: '#3a3a3a' },
      button: { tooltip: { textColor: '#cacaca' } },
      collapseButton: {
        border: { collapsed: '1px solid #404040' },
        iconColor: '#dbdbdb',
      },
      header: { dividerColor: '#3a3a3a' },
      footer: {
        dividerColor: '#cacaca',
        link: { textColor: '#cacaca' },
        text: { textColor: '#cacaca' },
      },
      item: {
        states: {
          normal: { textColor: '#cacaca' },
          hover: { textColor: '#121212', bgColor: '#ffffff' },
          active: { textColor: '#091a23', bgColor: '#e8ebec' },
          activeHover: { textColor: '#f6f6f6' },
        },
        tooltip: { textColor: '#cacaca' },
        button: {
          bgColor: '#80dbff',
          borderColor: '#091a23',
          textColor: '#091a23',
        },
      },
    },
    skeleton: {
      card: { bgColor: '#121212' },
      shades: {
        light: { baseColor: '#000000', highlightColor: '#1a1a1a' },
        dark: { baseColor: '#3a3a3a' },
      },
    },
    slider: {
      track: {
        states: {
          normal: { bgColor: '#091a23' },
          disabled: { bgColor: '#091a23' },
        },
      },
      range: {
        states: {
          normal: { bgColor: '#80dbff' },
          disabled: { bgColor: '#f6f6f6' },
        },
      },
      thumb: {
        states: {
          normal: { bgColor: '#00000000', borderColor: '#80dbff' },
          disabled: { bgColor: '#5a5a5a', borderColor: '#f6f6f6' },
        },
      },
      mark: {
        rangeStates: {
          inRange: {
            normal: { bgColor: '#404040' },
            disabled: { bgColor: '#2d4754' },
          },
          outOfRange: {
            normal: { bgColor: '#2d4754' },
            disabled: { bgColor: '#163341' },
          },
        },
      },
    },
    stepper: {
      step: {
        states: {
          idle: {
            indicator: { bgColor: '#5a5a5a', iconColor: '#121212' },
            label: { textColor: '#cacaca' },
            separator: { bgColor: '#4a4a4a' },
          },
          focused: {
            indicator: { bgColor: '#f6f6f6', iconColor: '#121212' },
            label: { textColor: '#f6f6f6' },
            separator: { bgColor: '#4a4a4a' },
          },
          completed: {
            indicator: { bgColor: '#5bc69b', iconColor: '#121212' },
            label: { textColor: '#bde8d7' },
            separator: { bgColor: '#80dbff' },
          },
        },
      },
    },
    switchButton: {
      toggleStates: {
        on: {
          normal: {
            bgColor: '#40a5cd',
            borderColor: '#40a5cd',
            thumbColor: '#f6f6f6',
            textColor: '#f6f6f6',
          },
          disabled: {
            bgColor: '#ffffff',
            borderColor: '#ffffff',
            thumbColor: '#cacaca',
            textColor: '#ffffff',
          },
          readonly: {
            bgColor: '#121212',
            borderColor: '#cacaca',
            thumbColor: '#cacaca',
            textColor: '#121212',
          },
        },
        off: {
          normal: {
            bgColor: '#4a4a4a',
            borderColor: '#4a4a4a',
            thumbColor: '#f6f6f6',
            textColor: '#f6f6f6',
          },
          disabled: {
            bgColor: '#ffffff',
            borderColor: '#ffffff',
            thumbColor: '#cacaca',
            textColor: '#ffffff',
          },
          readonly: {
            bgColor: '#121212',
            borderColor: '#cacaca',
            thumbColor: '#cacaca',
            textColor: '#121212',
          },
        },
      },
    },
    table: {
      table: {
        tableContainer: {
          backgroundColor: '#121212',
          boxShadow: '0px 0px 0px 1px #5a5a5a',
        },
        topBar: { separator: { color: '#3a3a3a' } },
        bottomBar: { separator: { color: '#3a3a3a' } },
        tableTh: { color: '#dbdbdb', borderRight: '#3a3a3a' },
        tableHeaderRow: { bgColor: '#121212', separator: { color: '#3a3a3a' } },
        tableHeaderCell: { color: '#dbdbdb', separator: { color: '#3a3a3a' } },
        tableBodyRow: {
          separator: { color: '#3a3a3a' },
          borderTop: '#3a3a3a',
          backgroundColor: '#1a1a1a',
          hoverBoxShadow: '0 0 1.6rem #0000000f, 0 0 1.6rem #0000000f',
        },
        tableBodyCell: { color: '#cacaca' },
      },
      pagination: {
        bar: { borderColor: '#3a3a3a', textColor: '#cacaca' },
        navButton: { color: '#cacaca', disabledColor: '#3a3a3a' },
        select: { textColor: '#cacaca' },
      },
    },
    tableHeading: {
      separator: { color: '#3a3a3a' },
      searchInput: { states: { hover: { borderColor: '#4a4a4a' } } },
    },
    tabs: {
      variants: {
        default: {
          tabsLine: { color: '#2e2e2e' },
          tab: {
            states: {
              normal: { textColor: '#cacaca' },
              hover: { textColor: '#cacaca' },
              active: { textColor: '#f6f6f6' },
              disabled: { textColor: '#5a5a5a' },
            },
          },
          tabMarker: {
            states: {
              hover: { color: '#cacaca' },
              active: { color: '#f6f6f6' },
            },
          },
        },
        sub: {
          tab: {
            states: {
              normal: { textColor: '#cacaca' },
              hover: { bgColor: '#3a3a3a' },
              active: {
                textColor: '#f6f6f6',
                bgColor: '#1a1a1a',
                borderColor: '#f6f6f6',
              },
              disabled: { textColor: '#f6f6f6' },
            },
          },
        },
      },
    },
    textButton: {
      variants: {
        primary: {
          states: {
            normal: { textColor: '#f6f6f6' },
            hover: { bgColor: '#3a3a3a', textColor: '#f6f6f6' },
            active: { bgColor: '#404040', textColor: '#f6f6f6' },
            disabled: { textColor: '#5a5a5a' },
          },
        },
        destructive: {
          states: {
            normal: { textColor: '#b96b6b' },
            hover: { bgColor: '#4a2a2a', textColor: '#b96b6b' },
            active: { bgColor: '#6a3a3a', textColor: '#b96b6b' },
            disabled: { textColor: '#f29a9a' },
          },
        },
        secondary: {
          states: {
            normal: { textColor: '#5c707a' },
            hover: { bgColor: '#f9fafa', textColor: '#5c707a' },
            active: { bgColor: '#5c707a' },
            disabled: { textColor: '#2d4754' },
          },
        },
        'primary-inline': {
          states: {
            normal: { textColor: '#00587d' },
            hover: { textColor: '#40a5cd' },
            active: { textColor: '#f7f7f7' },
            disabled: { textColor: '#cacaca' },
          },
        },
        'destructive-inline': {
          states: {
            normal: { textColor: '#b96b6b' },
            hover: { textColor: '#8a4a4a' },
            active: { textColor: '#d17b7b' },
            disabled: { textColor: '#e68a8a' },
          },
        },
        'secondary-inline': {
          states: {
            normal: { textColor: '#5c707a' },
            hover: { textColor: '#8a99a0' },
            active: { textColor: '#5c707a' },
            disabled: { textColor: '#2d4754' },
          },
        },
        upsell: { states: { disabled: { textColor: '#3a3a3a' } } },
        'upsell-inline': { states: { disabled: { textColor: '#3a3a3a' } } },
      },
    },
    themeModeSwitch: { borderColor: '#5a5a5a', bgColor: '#000000' },
    toggleButton: {
      toggleStates: {
        on: {
          normal: { bgColor: '#4a4a4a', textColor: '#f6f6f6' },
          hover: { bgColor: '#3a3a3a', textColor: '#f6f6f6' },
          active: { textColor: '#f6f6f6' },
          disabled: { textColor: '#8a99a0' },
        },
        off: {
          normal: { textColor: '#f6f6f6' },
          hover: { bgColor: '#3a3a3a', textColor: '#f6f6f6' },
          active: { bgColor: '#5a5a5a', textColor: '#f6f6f6' },
          disabled: { textColor: '#8a99a0' },
        },
      },
      counter: { bgColor: '#163341' },
    },
    tooltip: {
      textColor: '#dbdbdb',
      bgColor: '#1a1a1a',
      shadow: '0 0 0.5px 1px #3a3a3a',
      arrow: { shadow: '#3a3a3a 0px 1.5px' },
    },
    treeView: {
      item: { selectedBgColor: '#3a3a3a' },
      arrow: { iconColor: '#dbdbdb' },
    },
    typography: {
      colors: {
        primary: '#dbdbdb',
        secondary: '#cacaca',
        notice: '#7547de',
        success: '#5bc69b',
        attention: '#a47e3a',
        danger: '#b96b6b',
        informative: '#40a5cd',
      },
    },
    windowBar: {
      variants: {
        white: {
          backgroundColor: '#121212',
          color: '#cacaca',
          borderColor: '#3a3a3a',
        },
        light: {
          backgroundColor: '#1a1a1a',
          color: '#cacaca',
          borderColor: '#3a3a3a',
        },
        default: {
          backgroundColor: '#000000',
          color: '#cacaca',
          borderColor: '#4a4a4a',
        },
        informative: {
          backgroundColor: '#2e2e2e',
          color: '#f6f6f6',
          borderColor: '#00587d',
        },
        success: {
          backgroundColor: '#12281f',
          color: '#bde8d7',
          borderColor: '#3a8365',
        },
        notice: {
          backgroundColor: '#170e2c',
          color: '#c8b5f2',
          borderColor: '#2f1c59',
        },
        danger: {
          backgroundColor: '#4a2a2a',
          color: '#e68a8a',
          borderColor: '#6a3a3a',
        },
        attention: {
          backgroundColor: '#3c2a14',
          color: '#e7c05a',
          borderColor: '#7a5d29',
        },
        disabled: {
          backgroundColor: '#1a1a1a',
          color: '#4a4a4a',
          borderColor: '#000000',
        },
      },
    },
  },
  core: { focus: { color: '#002f47' } },
} as const
