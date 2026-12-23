// The app light component colors. The library light theme paints components in its
// own palette; these values keep the colors the app light theme has used.
export const LIGHT_COMPONENT_COLORS = {
  components: {
    actionIconButton: {
      variants: {
        primary: {
          normal: { bgColor: '#091a23' },
          hover: { bgColor: '#4d6992' },
          active: { bgColor: '#091a23' },
          disabled: { bgColor: '#eaedf2', textColor: '#8094b1' },
        },
        secondary: {
          normal: { bgColor: '#006e9b', textColor: '#ffffff' },
          hover: { bgColor: '#40a5cd' },
          active: { bgColor: '#006e9b' },
          disabled: { bgColor: '#eaedf2', textColor: '#8094b1' },
        },
      },
    },
    appBar: {
      separator: '1px solid #eaedf2',
      boxShadow: '0px 1px 0px 0px #eaedf2',
      variants: {
        default: {
          color: '#01112a',
          userNameColor: '#5c707a',
          accountNameColor: '#01112a',
        },
        alert: {
          bgColor: '#dc373c',
          color: '#ffffff',
          userNameColor: '#ffffff',
          accountNameColor: '#ffffff',
        },
      },
    },
    appSelectionMenu: {
      trigger: {
        toggleStates: {
          on: {
            normal: {
              bgColor: '#e8ebec',
              borderColor: '#e8ebec',
              textColor: '#121212',
            },
          },
          off: {
            normal: { textColor: '#121212' },
            hover: {
              bgColor: '#f4f6f7',
              borderColor: '#e8ebec',
              textColor: '#121212',
            },
          },
        },
      },
      item: { label: { color: '#01112a' } },
    },
    badge: {
      variants: {
        white: {
          color: '#4d6992',
          borderColor: '#eaedf2',
          iconColor: 'inherit',
        },
        light: {
          backgroundColor: '#fafbfb',
          color: '#4d6992',
          borderColor: '#eaedf2',
          iconColor: 'inherit',
        },
        default: {
          backgroundColor: '#f2fbff',
          color: '#006e9b',
          borderColor: '#40a5cd',
          iconColor: 'inherit',
        },
        informative: {
          backgroundColor: '#f5f8ff',
          color: '#061457',
          borderColor: '#40a5cd',
          iconColor: 'inherit',
        },
        success: {
          backgroundColor: '#eff9f5',
          color: '#244f3e',
          borderColor: '#8cd7b9',
          iconColor: '#3a8365',
        },
        notice: {
          backgroundColor: '#f1edfc',
          color: '#2f1c59',
          borderColor: '#c8b5f2',
          iconColor: '#52329b',
        },
        danger: {
          backgroundColor: '#fcebec',
          color: '#6e1c1e',
          borderColor: '#f5c3c5',
          iconColor: '#b02c30',
        },
        attention: {
          backgroundColor: '#fff7ea',
          color: '#664611',
          borderColor: '#ffc76b',
          iconColor: '#a06c18',
        },
        disabled: {
          backgroundColor: '#fafbfb',
          color: '#c1cbd9',
          borderColor: '#f4f6f7',
          iconColor: '#c1cbd9',
        },
      },
    },
    boxSelectionGroup: {
      item: {
        states: {
          default: {
            normal: {
              borderColor: '#8094b1',
              textColor: '#01112a',
              iconColor: '#4d6992',
            },
            hover: {
              borderColor: '#7547de',
              markerColor: '#7547de',
              textColor: '#01112a',
              iconColor: '#4d6992',
            },
            disabled: { borderColor: '#c1cbd9' },
          },
          checked: {
            normal: {
              borderColor: '#006e9b',
              markerColor: '#006e9b',
              textColor: '#01112a',
              iconColor: '#4d6992',
            },
            disabled: {
              bgColor: '#fafbfb',
              borderColor: '#c1cbd9',
              markerColor: '#c1cbd9',
            },
          },
        },
      },
    },
    button: {
      variants: {
        primary: {
          normal: { bgColor: '#091a23', borderColor: '#091a23' },
          hover: { bgColor: '#2d4754', borderColor: '#2d4754' },
          active: { bgColor: '#163341', borderColor: '#163341' },
          disabled: {
            bgColor: '#f4f5f6',
            borderColor: '#f4f5f6',
            textColor: '#b9c2c6',
          },
        },
        destructive: {
          normal: { bgColor: '#dc373c', borderColor: '#dc373c' },
          hover: { bgColor: '#ea878a', borderColor: '#ea878a' },
          active: { bgColor: '#b02c30', borderColor: '#b02c30' },
          disabled: {
            bgColor: '#fcebec',
            borderColor: '#fcebec',
            textColor: '#f5c3c5',
          },
        },
        'secondary-fill': {
          normal: {
            bgColor: '#006e9b',
            borderColor: '#006e9b',
            textColor: '#f2fbff',
          },
          hover: {
            bgColor: '#40a5cd',
            borderColor: '#40a5cd',
            textColor: '#f2fbff',
          },
          active: {
            bgColor: '#006e9b',
            borderColor: '#006e9b',
            textColor: '#f2fbff',
          },
          disabled: {
            bgColor: '#f4f5f6',
            borderColor: '#f4f5f6',
            textColor: '#b9c2c6',
          },
        },
        'secondary-invert': {
          normal: {
            bgColor: '#d0f1ff',
            borderColor: '#d0f1ff',
            textColor: '#2d4754',
          },
          hover: {
            bgColor: '#f2fbff',
            borderColor: '#f2fbff',
            textColor: '#006e9b',
          },
          active: {
            bgColor: '#d0f1ff',
            borderColor: '#d0f1ff',
            textColor: '#2d4754',
          },
          disabled: {
            bgColor: '#f4f5f6',
            borderColor: '#f4f5f6',
            textColor: '#b9c2c6',
          },
        },
        'secondary-ghost': {
          normal: { borderColor: '#091a23', textColor: '#091a23' },
          hover: { borderColor: '#2d4754', textColor: '#2d4754' },
          active: { borderColor: '#163341', textColor: '#163341' },
          disabled: { borderColor: '#b9c2c6', textColor: '#b9c2c6' },
        },
        upsell: {
          disabled: {
            bgColor: '#ffffff',
            borderColor: '#fafbfb',
            textColor: '#eaedf2',
          },
        },
        'upsell-invert': {
          disabled: {
            bgColor: '#ffffff',
            borderColor: '#fafbfb',
            textColor: '#eaedf2',
          },
        },
        'upsell-ghost': {
          disabled: { borderColor: '#fafbfb', textColor: '#eaedf2' },
        },
      },
    },
    buttonGroup: {
      border: '1px solid #8094b1',
      button: {
        toggleStates: {
          on: {
            normal: {
              bgColor: '#006e9b',
              textColor: '#ffffff',
              borderColor: '#006e9b',
            },
            hover: {
              bgColor: '#006e9b',
              textColor: '#ffffff',
              borderColor: '#006e9b',
            },
            active: {
              bgColor: '#006e9b',
              textColor: '#ffffff',
              borderColor: '#006e9b',
            },
            disabled: {
              bgColor: '#eaedf2',
              textColor: '#8094b1',
              borderColor: '#eaedf2',
            },
          },
          off: {
            normal: {
              bgColor: '#ffffff',
              textColor: '#4d6992',
              borderColor: '#ffffff',
            },
            hover: {
              bgColor: '#eaedf2',
              textColor: '#4d6992',
              borderColor: '#eaedf2',
            },
            active: {
              bgColor: '#eaedf2',
              textColor: '#4d6992',
              borderColor: '#eaedf2',
            },
            disabled: {
              bgColor: '#f4f6f7',
              textColor: '#c1cbd9',
              borderColor: '#f4f6f7',
            },
          },
        },
      },
    },
    card: { variants: { primary: { borderColor: '#bcbec0' } } },
    checkbox: {
      variants: {
        primary: {
          on: {
            normal: { bgColor: '#006e9b' },
            disabled: { bgColor: '#8094b1', textColor: '#8094b1' },
          },
          off: {
            normal: { borderColor: '#091a23', textColor: '#01112a' },
            disabled: { borderColor: '#8094b1', textColor: '#8094b1' },
          },
        },
        danger: {
          on: {
            normal: { bgColor: '#dc373c', textColor: '#dc373c' },
            disabled: { bgColor: '#f5c3c5', textColor: '#f5c3c5' },
          },
          off: {
            normal: { borderColor: '#dc373c', textColor: '#dc373c' },
            disabled: { borderColor: '#f5c3c5', textColor: '#f5c3c5' },
          },
        },
      },
    },
    chip: {
      variant: {
        regular: {
          normal: { bgColor: '#e8ebec' },
          disabled: { bgColor: '#eaedf2', textColor: '#8094b1' },
        },
        flat: {
          normal: { bgColor: '#eaedf2', textColor: '#4d6992' },
          disabled: { bgColor: '#eaedf2', textColor: '#8094b1' },
        },
      },
      closeButton: {
        variant: { regular: { color: '#163341' }, flat: { color: '#8094b1' } },
      },
    },
    chipList: {
      popupList: {
        bgColor: '#ffffff',
        color: '#4d6992',
        disabledColor: '#c1cbd9',
      },
    },
    countryFlag: { borderColor: '#c1cbd9' },
    drawer: {
      header: { closeIconColor: '#01112a', textColor: '#01112a' },
      description: { textColor: '#01112a' },
      footer: { border: '1px solid #eaedf2' },
    },
    filters: {
      chipList: { border: '1px solid #eaedf2' },
      filtersBar: {
        separator: { color: '#eaedf2' },
        trigger: { off: { color: '#01112a' } },
      },
    },
    formField: { additionalText: { error: { textColor: '#dc373c' } } },
    highlightedIcon: {
      variants: {
        primary: { background: '#f5f8ff', text: '#006e9b' },
        secondary: { background: '#f4f5f6', text: '#163341' },
        informative: { background: '#f5f8ff', text: '#006e9b' },
        notice: { background: '#f1edfc', text: '#7547de' },
        success: { background: '#eff9f5', text: '#5bc69b' },
        attention: { background: '#fff7ea', text: '#ffaf2b' },
        error: { background: '#fcebec', text: '#dc373c' },
        neutral: { background: '#f4f6f7', text: '#4d6992' },
      },
    },
    iconButton: {
      states: {
        hover: { bgColor: '#f4f6f7' },
        active: { bgColor: '#eaedf2' },
        disabled: { textColor: '#c1cbd9' },
      },
    },
    input: {
      resetButton: { iconColor: '#01112a' },
      indicator: {
        errorTooltipTextColor: '#dc373c',
        errorIconColor: '#dc373c',
        successIconColor: '#5bc69b',
      },
      placeholder: { textColor: '#8094b1' },
      states: {
        normal: { textColor: '#01112a', borderColor: '#8094b1' },
        focused: { borderColor: '#163341' },
        success: { borderColor: '#5bc69b' },
        error: { borderColor: '#dc373c' },
        disabled: {
          bgColor: '#fafbfb',
          textColor: '#8094b1',
          borderColor: '#eaedf2',
        },
        readonly: { textColor: '#01112a' },
      },
      search: { iconColor: '#4d6992', resetButton: { iconColor: '#01112a' } },
      counter: { valueLabel: { textColor: '#4d6992' } },
      additionalText: {
        normal: { textColor: '#8094b1' },
        error: { textColor: '#dc373c' },
      },
    },
    keyValueList: {
      container: { boxShadow: '0px 0px 0px 1px #8094b1' },
      headerRow: { separator: { color: '#eaedf2' } },
      headerCell: { color: '#01112a', separator: { color: '#eaedf2' } },
      bodyCell: { color: '#4d6992' },
    },
    label: {
      state: {
        normal: { textColor: '#01112a' },
        readonly: { textColor: '#4d6992' },
      },
      infoIcon: { iconColor: '#4d6992' },
      optional: { textColor: '#8094b1' },
      required: { textColor: '#dc373c' },
    },
    layouts: { flexDivider: { color: '#eaedf2' } },
    link: {
      variants: {
        block: {
          states: {
            normal: { textColor: '#006e9b' },
            hover: { bgColor: '#f2fbff', textColor: '#006e9b' },
            active: { bgColor: '#f5f8ff', textColor: '#006e9b' },
            disabled: { textColor: '#8a99a0' },
          },
        },
        inline: {
          states: {
            normal: { textColor: '#006e9b' },
            hover: { textColor: '#006e9b' },
            active: { textColor: '#006e9b' },
            disabled: { textColor: '#8a99a0' },
          },
        },
      },
    },
    loader: {
      variants: {
        regular: { bgColor: '#f2fbff', color: '#091a23', textColor: '#4d6992' },
        pending: { bgColor: '#ffdfaa', color: '#a06c18', textColor: '#4d6992' },
        inverse: { bgColor: 'rgba(255, 255, 255, 0.2)' },
      },
    },
    menu: {
      dropDown: { bgColor: '#ffffff' },
      separator: { bgColor: '#eaedf2' },
      label: {
        variants: {
          header: { textColor: '#01112a' },
          sub: { textColor: '#163341' },
        },
      },
      item: {
        subHead: { textColor: '#01112a' },
        variants: {
          primary: {
            normal: { textColor: '#4d6992' },
            hover: { bgColor: '#f4f6f7' },
            selected: { textColor: '#091a23' },
            disabled: { textColor: '#c1cbd9' },
          },
          destructive: {
            normal: { textColor: '#dc373c' },
            hover: { bgColor: '#fcebec' },
            selected: { textColor: '#b02c30' },
            disabled: { textColor: '#c1cbd9' },
          },
        },
      },
    },
    modal: {
      bgColor: '#ffffff',
      header: { closeIconColor: '#4d6992', textColor: '#01112a' },
      description: { textColor: '#01112a' },
      body: { textColor: '#4d6992' },
      overlay: { bgColor: 'rgba(255, 255, 255, 0.9)' },
    },
    moreInfoIcon: { iconColor: '#4d6992' },
    popover: { bgColor: '#ffffff' },
    popupCard: {
      closeButton: { iconColor: '#4d6992' },
      header: { textColor: '#01112a' },
      body: { textColor: '#01112a' },
    },
    progressBar: {
      variant: {
        normal: { color: '#e8ebec' },
        danger: { color: '#fcebec' },
        attention: { color: '#fff7ea' },
        success: { color: '#eff9f5' },
      },
      indicator: {
        variant: {
          normal: { color: '#091a23' },
          danger: { color: '#b02c30' },
          attention: { color: '#a06c18' },
          success: { color: '#3a8365' },
        },
      },
      text: { color: '#01112a' },
    },
    radio: {
      variants: {
        primary: {
          on: {
            normal: { bgColor: '#006e9b', textColor: '#01112a' },
            disabled: { bgColor: '#c1cbd9', textColor: '#c1cbd9' },
          },
          off: {
            normal: { bgColor: '#ffffff', textColor: '#01112a' },
            disabled: {
              bgColor: '#ffffff',
              borderColor: '#c1cbd9',
              textColor: '#c1cbd9',
            },
          },
        },
      },
    },
    searchBar: {
      shadow: '0px 0px 0px 1px #8094b1',
      filtersSection: { borderColor: '#eaedf2' },
      actionsBar: { separator: { color: '#eaedf2' } },
    },
    section: {
      borderColor: '#bcbec0',
      header: {
        backgroundColor: '#f4f6f7',
        label: { textColor: '#01112a' },
        summaryBar: { collapsableBackgroundColor: '#fafbfb' },
        categoryValueList: {
          categoryValueChip: {
            categoryTextColor: '#01112a',
            valueTextColor: '#4d6992',
          },
          divider: { backgroundColor: '#c1cbd9' },
          counter: { textColor: '#01112a' },
        },
      },
      separator: { color: '#8094b1' },
    },
    select: {
      indicator: {
        errorTooltipTextColor: '#dc373c',
        errorIconColor: '#dc373c',
        successIconColor: '#5bc69b',
      },
      placeholder: { textColor: '#8094b1' },
      reset: { iconColor: '#8094b1' },
      arrow: { iconColor: '#01112a' },
      states: {
        normal: { borderColor: '#8094b1', textColor: '#01112a' },
        focused: { borderColor: '#163341' },
        opened: { borderColor: '#163341' },
        success: { borderColor: '#5bc69b' },
        error: { borderColor: '#dc373c' },
        disabled: {
          bgColor: '#fafbfb',
          borderColor: '#eaedf2',
          textColor: '#8094b1',
        },
        readonly: { textColor: '#01112a' },
      },
      dropdown: {
        bgColor: '#ffffff',
        footer: { separator: { color: '#eaedf2' } },
        option: {
          states: {
            normal: { textColor: '#4d6992' },
            highlighted: { bgColor: '#eaedf2' },
            checked: { textColor: '#091a23' },
            disabled: { textColor: '#8094b1' },
          },
        },
      },
    },
    semanticButton: {
      variants: {
        success: {
          primary: {
            normal: { bgColor: '#3a8365', borderColor: '#3a8365' },
            hover: { bgColor: '#5bc69b', borderColor: '#5bc69b' },
            active: { bgColor: '#244f3e', borderColor: '#244f3e' },
            disabled: {
              bgColor: '#eaedf2',
              borderColor: '#eaedf2',
              textColor: '#8094b1',
            },
          },
          secondary: {
            normal: { borderColor: '#3a8365', textColor: '#3a8365' },
            hover: {
              bgColor: 'color-mix(in srgb-linear, #244f3e 6%, transparent)',
              borderColor: '#3a8365',
              textColor: '#3a8365',
            },
            active: {
              bgColor: 'color-mix(in srgb-linear, #244f3e 12%, transparent)',
              borderColor: '#3a8365',
              textColor: '#3a8365',
            },
            disabled: { borderColor: '#c1cbd9', textColor: '#c1cbd9' },
          },
        },
        attention: {
          primary: {
            normal: { bgColor: '#a06c18', borderColor: '#a06c18' },
            hover: { bgColor: '#ffaf2b', borderColor: '#ffaf2b' },
            active: { bgColor: '#664611', borderColor: '#664611' },
            disabled: {
              bgColor: '#eaedf2',
              borderColor: '#eaedf2',
              textColor: '#8094b1',
            },
          },
          secondary: {
            normal: { borderColor: '#a06c18', textColor: '#a06c18' },
            hover: {
              bgColor: 'color-mix(in srgb-linear, #664611 6%, transparent)',
              borderColor: '#a06c18',
              textColor: '#a06c18',
            },
            active: {
              bgColor: 'color-mix(in srgb-linear, #664611 12%, transparent)',
              borderColor: '#a06c18',
              textColor: '#a06c18',
            },
            disabled: { borderColor: '#c1cbd9', textColor: '#c1cbd9' },
          },
        },
        danger: {
          primary: {
            normal: { bgColor: '#b02c30', borderColor: '#b02c30' },
            hover: { bgColor: '#dc373c', borderColor: '#dc373c' },
            active: { bgColor: '#6e1c1e', borderColor: '#6e1c1e' },
            disabled: {
              bgColor: '#eaedf2',
              borderColor: '#eaedf2',
              textColor: '#8094b1',
            },
          },
          secondary: {
            normal: { borderColor: '#b02c30', textColor: '#b02c30' },
            hover: {
              bgColor: 'color-mix(in srgb-linear, #6e1c1e 6%, transparent)',
              borderColor: '#b02c30',
              textColor: '#b02c30',
            },
            active: {
              bgColor: 'color-mix(in srgb-linear, #6e1c1e 12%, transparent)',
              borderColor: '#b02c30',
              textColor: '#b02c30',
            },
            disabled: { borderColor: '#c1cbd9', textColor: '#c1cbd9' },
          },
        },
        notice: {
          primary: {
            normal: { bgColor: '#52329b', borderColor: '#52329b' },
            hover: { bgColor: '#7547de', borderColor: '#7547de' },
            active: { bgColor: '#2f1c59', borderColor: '#2f1c59' },
            disabled: {
              bgColor: '#eaedf2',
              borderColor: '#eaedf2',
              textColor: '#8094b1',
            },
          },
          secondary: {
            normal: { borderColor: '#52329b', textColor: '#52329b' },
            hover: {
              bgColor: 'color-mix(in srgb-linear, #2f1c59 6%, transparent)',
              borderColor: '#52329b',
              textColor: '#52329b',
            },
            active: {
              bgColor: 'color-mix(in srgb-linear, #2f1c59 12%, transparent)',
              borderColor: '#52329b',
              textColor: '#52329b',
            },
            disabled: { borderColor: '#c1cbd9', textColor: '#c1cbd9' },
          },
        },
        informative: {
          primary: {
            normal: { bgColor: '#091a23', borderColor: '#091a23' },
            hover: { bgColor: '#006e9b', borderColor: '#006e9b' },
            active: { bgColor: '#163341', borderColor: '#163341' },
            disabled: {
              bgColor: '#eaedf2',
              borderColor: '#eaedf2',
              textColor: '#8094b1',
            },
          },
          secondary: {
            normal: { borderColor: '#091a23', textColor: '#091a23' },
            hover: {
              bgColor: 'color-mix(in srgb-linear, #061457 6%, transparent)',
              borderColor: '#091a23',
              textColor: '#091a23',
            },
            active: {
              bgColor: 'color-mix(in srgb-linear, #061457 12%, transparent)',
              borderColor: '#091a23',
              textColor: '#091a23',
            },
            disabled: { borderColor: '#c1cbd9', textColor: '#c1cbd9' },
          },
        },
      },
    },
    semanticContainer: {
      variants: {
        informative: {
          bgColor: '#f5f8ff',
          textColor: '#061457',
          borderColor: '#40a5cd',
        },
        success: {
          bgColor: '#eff9f5',
          textColor: '#244f3e',
          borderColor: '#8cd7b9',
        },
        notice: {
          bgColor: '#f1edfc',
          textColor: '#2f1c59',
          borderColor: '#9e7ee8',
        },
        danger: {
          bgColor: '#fcebec',
          textColor: '#6e1c1e',
          borderColor: '#ea878a',
        },
        attention: {
          bgColor: '#fff7ea',
          textColor: '#664611',
          borderColor: '#ffc76b',
        },
      },
    },
    semanticIcon: {
      variants: {
        informative: { iconColor: '#091a23' },
        danger: { iconColor: '#b02c30' },
        attention: { iconColor: '#a06c18' },
        notice: { iconColor: '#52329b' },
        success: { iconColor: '#3a8365' },
      },
    },
    sideBar: {
      bgColor: '#f4f6f7',
      borderRight: '1px solid #e8ebec',
      divider: { color: '#eaedf2' },
      button: { tooltip: { textColor: '#4d6992' } },
      collapseButton: {
        border: { collapsed: '1px solid #e8ebec' },
        iconColor: '#01112a',
      },
      header: { dividerColor: '#eaedf2' },
      footer: {
        dividerColor: '#4d6992',
        link: { textColor: '#4d6992' },
        text: { textColor: '#4d6992' },
      },
      item: {
        states: {
          normal: { textColor: '#091a23' },
          hover: { bgColor: '#e8ebec' },
          active: { textColor: '#f4f5f6', bgColor: '#091a23' },
          activeHover: { textColor: '#091a23' },
        },
        tooltip: { textColor: '#4d6992' },
        button: {
          bgColor: '#d0f1ff',
          borderColor: '#091a23',
          textColor: '#091a23',
        },
      },
    },
    skeleton: {
      card: { bgColor: '#ffffff' },
      shades: {
        light: { baseColor: '#f4f6f7', highlightColor: '#fafbfb' },
        dark: { baseColor: '#eaedf2' },
      },
    },
    slider: {
      track: {
        states: {
          normal: { bgColor: '#b9c2c6' },
          disabled: { bgColor: '#b9c2c6' },
        },
      },
      range: {
        states: {
          normal: { bgColor: '#006e9b' },
          disabled: { bgColor: '#c1cbd9' },
        },
      },
      thumb: {
        states: {
          normal: { bgColor: '#00000000', borderColor: '#006e9b' },
          disabled: { bgColor: '#00000000', borderColor: '#c1cbd9' },
        },
      },
      mark: {
        rangeStates: {
          inRange: {
            normal: { bgColor: '#e8ebec' },
            disabled: { bgColor: '#5c707a' },
          },
          outOfRange: {
            normal: { bgColor: '#5c707a' },
            disabled: { bgColor: '#5c707a' },
          },
        },
      },
    },
    stepper: {
      step: {
        states: {
          idle: {
            indicator: { bgColor: '#8094b1', iconColor: '#ffffff' },
            label: { textColor: '#4d6992' },
            separator: { bgColor: '#c1cbd9' },
          },
          focused: {
            indicator: { bgColor: '#091a23' },
            label: { textColor: '#091a23' },
            separator: { bgColor: '#c1cbd9' },
          },
          completed: {
            indicator: { bgColor: '#5bc69b' },
            label: { textColor: '#244f3e' },
            separator: { bgColor: '#006e9b' },
          },
        },
      },
    },
    switchButton: {
      toggleStates: {
        on: {
          normal: { bgColor: '#006e9b', borderColor: '#006e9b' },
          disabled: {
            bgColor: '#8a99a0',
            borderColor: '#8a99a0',
            textColor: '#2d4754',
          },
          readonly: {
            bgColor: '#ffffff',
            borderColor: '#8a99a0',
            thumbColor: '#8a99a0',
            textColor: '#01112a',
          },
        },
        off: {
          normal: { bgColor: '#2d4754', borderColor: '#2d4754' },
          disabled: {
            bgColor: '#8a99a0',
            borderColor: '#8a99a0',
            textColor: '#2d4754',
          },
          readonly: {
            bgColor: '#ffffff',
            borderColor: '#8a99a0',
            thumbColor: '#8a99a0',
            textColor: '#01112a',
          },
        },
      },
    },
    table: {
      table: {
        tableContainer: { boxShadow: '0px 0px 0px 1px #8094b1' },
        topBar: { separator: { color: '#eaedf2' } },
        bottomBar: { separator: { color: '#eaedf2' } },
        tableTh: { color: '#01112a', borderRight: '#eaedf2' },
        tableHeaderRow: { separator: { color: '#eaedf2' } },
        tableHeaderCell: { color: '#01112a', separator: { color: '#eaedf2' } },
        tableBodyRow: {
          separator: { color: '#eaedf2' },
          borderTop: '#eaedf2',
          backgroundColor: '#fafbfb',
          hoverBoxShadow: '0 0 1.6rem #0000000f, 0 0 1.6rem #0000000f',
        },
        tableBodyCell: { color: '#4d6992' },
      },
      pagination: {
        bar: { borderColor: '#8a99a0', textColor: '#4d6992' },
        navButton: { color: '#4d6992', disabledColor: '#8094b1' },
      },
    },
    tableHeading: {
      separator: { color: '#eaedf2' },
      searchInput: { states: { hover: { borderColor: '#c1cbd9' } } },
    },
    tabs: {
      variants: {
        default: {
          tabsLine: { color: '#e8ebec' },
          tab: {
            states: {
              normal: { textColor: '#163341' },
              disabled: { textColor: '#8a99a0' },
            },
          },
          tabMarker: { states: { hover: { color: '#8a99a0' } } },
        },
        sub: {
          tab: {
            states: {
              hover: { bgColor: '#f9fafa' },
              active: { bgColor: '#f9fafa', borderColor: '#e8ebec' },
              disabled: { textColor: '#8a99a0' },
            },
          },
        },
      },
    },
    textButton: {
      variants: {
        primary: {
          states: {
            normal: { textColor: '#091a23' },
            hover: { bgColor: '#eaedf2', textColor: '#091a23' },
            active: { bgColor: '#e8ebec', textColor: '#091a23' },
            disabled: { textColor: '#8094b1' },
          },
        },
        destructive: {
          states: {
            normal: { textColor: '#dc373c' },
            hover: { bgColor: '#fcebec', textColor: '#dc373c' },
            active: { bgColor: '#f5c3c5', textColor: '#dc373c' },
            disabled: { textColor: '#f5c3c5' },
          },
        },
        secondary: {
          states: {
            normal: { textColor: '#5c707a' },
            hover: { bgColor: '#f4f5f6', textColor: '#5c707a' },
            active: { bgColor: '#e8ebec', textColor: '#5c707a' },
            disabled: { textColor: '#eaedf2' },
          },
        },
        'primary-inline': {
          states: {
            normal: { textColor: '#091a23' },
            hover: { textColor: '#163341' },
            active: { textColor: '#091a23' },
            disabled: { textColor: '#8094b1' },
          },
        },
        'destructive-inline': {
          states: {
            normal: { textColor: '#dc373c' },
            hover: { textColor: '#ea878a' },
            active: { textColor: '#b02c30' },
            disabled: { textColor: '#f5c3c5' },
          },
        },
        'secondary-inline': {
          states: {
            normal: { textColor: '#5c707a' },
            hover: { textColor: '#8a99a0' },
            active: { textColor: '#5c707a' },
            disabled: { textColor: '#eaedf2' },
          },
        },
        upsell: { states: { disabled: { textColor: '#eaedf2' } } },
        'upsell-inline': { states: { disabled: { textColor: '#eaedf2' } } },
      },
    },
    themeModeSwitch: { borderColor: '#8094b1', bgColor: '#f4f6f7' },
    toggleButton: {
      toggleStates: {
        on: {
          normal: { bgColor: '#e8ebec' },
          hover: { bgColor: '#eaedf2' },
          disabled: { textColor: '#8094b1' },
        },
        off: {
          hover: { bgColor: '#eaedf2' },
          active: { bgColor: '#e8ebec' },
          disabled: { textColor: '#8094b1' },
        },
      },
      counter: { bgColor: '#163341' },
    },
    tooltip: { textColor: '#01112a' },
    treeView: {
      item: { selectedBgColor: '#eaedf2' },
      arrow: { iconColor: '#01112a' },
    },
    typography: {
      colors: {
        primary: '#01112a',
        secondary: '#4d6992',
        notice: '#7547de',
        success: '#5bc69b',
        attention: '#ffaf2b',
        danger: '#dc373c',
        informative: '#163341',
      },
    },
    windowBar: {
      variants: {
        white: {
          backgroundColor: '#ffffff',
          color: '#4d6992',
          borderColor: '#eaedf2',
        },
        light: {
          backgroundColor: '#fafbfb',
          color: '#4d6992',
          borderColor: '#eaedf2',
        },
        default: {
          backgroundColor: '#f4f6f7',
          color: '#4d6992',
          borderColor: '#c1cbd9',
        },
        informative: {
          backgroundColor: '#f5f8ff',
          color: '#091a23',
          borderColor: '#40a5cd',
        },
        success: {
          backgroundColor: '#eff9f5',
          color: '#244f3e',
          borderColor: '#8cd7b9',
        },
        notice: {
          backgroundColor: '#f1edfc',
          color: '#2f1c59',
          borderColor: '#c8b5f2',
        },
        danger: {
          backgroundColor: '#fcebec',
          color: '#6e1c1e',
          borderColor: '#f5c3c5',
        },
        attention: {
          backgroundColor: '#fff7ea',
          color: '#664611',
          borderColor: '#ffc76b',
        },
        disabled: {
          backgroundColor: '#fafbfb',
          color: '#c1cbd9',
          borderColor: '#f4f6f7',
        },
      },
    },
  },
  core: { focus: { color: '#091a23' } },
} as const
