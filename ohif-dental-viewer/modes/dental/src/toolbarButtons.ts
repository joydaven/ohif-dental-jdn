// Dental Mode Toolbar Buttons Configuration 
const toolbarButtons = [
  // Viewport Action Menu Items
  {
    id: 'modalityLoadBadge',
    uiType: 'ohif.modalityLoadBadge',
    props: {
      icon: 'Status',
      label: 'Status',
      tooltip: 'Status',
      evaluate: {
        name: 'evaluate.modalityLoadBadge',
        hideWhenDisabled: true,
      },
    },
  },
  {
    id: 'navigationComponent',
    uiType: 'ohif.navigationComponent',
    props: {
      icon: 'Navigation',
      label: 'Navigation',
      tooltip: 'Navigation',
      evaluate: {
        name: 'evaluate.navigationComponent',
        hideWhenDisabled: true,
      },
    },
  },
  {
    id: 'orientationMenu',
    uiType: 'ohif.orientationMenu',
    props: {
      icon: 'Orientation',
      label: 'Orientation',
      tooltip: 'Orientation',
      evaluate: {
        name: 'evaluate.orientationMenu',
        hideWhenDisabled: true,
      },
    },
  },
  {
    id: 'dataOverlayMenu',
    uiType: 'ohif.dataOverlayMenu',
    props: {
      icon: 'DataOverlay',
      label: 'Data Overlay',
      tooltip: 'Data Overlay',
      evaluate: {
        name: 'evaluate.dataOverlayMenu',
        hideWhenDisabled: true,
      },
    },
  },
  {
    id: 'windowLevelMenu',
    uiType: 'ohif.windowLevelMenu',
    props: {
      icon: 'WindowLevel',
      label: 'Window Level',
      tooltip: 'Window Level Presets',
      evaluate: {
        name: 'evaluate.windowLevelMenu',
        hideWhenDisabled: true,
      },
    },
  },
  // Standard measurement tools
  {
    id: 'MeasurementTools',
    uiType: 'ohif.toolButtonList',
    props: {
      groupId: 'MeasurementTools',
      primary: {
        id: 'Length',
        icon: 'tool-length',
        label: 'Length',
        type: 'tool',
        commands: [
          {
            commandName: 'setToolActive',
            commandOptions: {
              toolName: 'Length',
            },
            context: 'CORNERSTONE',
          },
        ],
        tooltip: 'Length Tool',
      },
      secondary: {
        icon: 'chevron-down',
        label: '',
        isActive: true,
        tooltip: 'More Measure Tools',
      },
      items: [
        {
          id: 'Length',
          icon: 'tool-length',
          label: 'Length',
          type: 'tool',
          commands: [
            {
              commandName: 'setToolActive',
              commandOptions: {
                toolName: 'Length',
              },
              context: 'CORNERSTONE',
            },
          ],
          tooltip: 'Length Tool',
        },
        {
          id: 'Bidirectional',
          icon: 'tool-bidirectional',
          label: 'Bidirectional',
          type: 'tool',
          commands: [
            {
              commandName: 'setToolActive',
              commandOptions: {
                toolName: 'Bidirectional',
              },
              context: 'CORNERSTONE',
            },
          ],
          tooltip: 'Bidirectional Tool',
        },
        {
          id: 'Angle',
          icon: 'tool-angle',
          label: 'Angle',
          type: 'tool',
          commands: [
            {
              commandName: 'setToolActive',
              commandOptions: {
                toolName: 'Angle',
              },
              context: 'CORNERSTONE',
            },
          ],
          tooltip: 'Angle Tool',
        },
        {
          id: 'EllipticalROI',
          icon: 'tool-elipse',
          label: 'Ellipse',
          type: 'tool',
          commands: [
            {
              commandName: 'setToolActive',
              commandOptions: {
                toolName: 'EllipticalROI',
              },
              context: 'CORNERSTONE',
            },
          ],
          tooltip: 'Ellipse Tool',
        },
      ],
    },
  },
  // Zoom
  {
    id: 'Zoom',
    uiType: 'ohif.toolButton',
    props: {
      type: 'tool',
      icon: 'tool-zoom',
      label: 'Zoom',
      commands: [
        {
          commandName: 'setToolActive',
          commandOptions: {
            toolName: 'Zoom',
          },
          context: 'CORNERSTONE',
        },
      ],
      evaluate: 'evaluate.cornerstoneTool',
    },
  },
  // Pan
  {
    id: 'Pan',
    uiType: 'ohif.toolButton',
    props: {
      type: 'tool',
      icon: 'tool-move',
      label: 'Pan',
      commands: [
        {
          commandName: 'setToolActive',
          commandOptions: {
            toolName: 'Pan',
          },
          context: 'CORNERSTONE',
        },
      ],
      evaluate: 'evaluate.cornerstoneTool',
    },
  },
  // Window Level
  {
    id: 'WindowLevel',
    uiType: 'ohif.toolButton',
    props: {
      type: 'tool',
      icon: 'tool-window-level',
      label: 'Window Level',
      commands: [
        {
          commandName: 'setToolActive',
          commandOptions: {
            toolName: 'WindowLevel',
          },
          context: 'CORNERSTONE',
        },
      ],
      evaluate: 'evaluate.cornerstoneTool',
    },
  },
  // Layout
  {
    id: 'Layout',
    uiType: 'ohif.layoutSelector',
    props: {
      rows: 3,
      columns: 3,
    },
  },
  // More Tools
  {
    id: 'MoreTools',
    uiType: 'ohif.toolButtonList',
    props: {
      groupId: 'MoreTools',
      primary: {
        id: 'Reset',
        icon: 'tool-reset',
        label: 'Reset',
        type: 'command',
        commands: [
          {
            commandName: 'resetViewport',
            context: 'CORNERSTONE',
          },
        ],
        tooltip: 'Reset',
      },
      secondary: {
        icon: 'chevron-down',
        label: '',
        isActive: true,
        tooltip: 'More Tools',
      },
      items: [
        {
          id: 'Reset',
          icon: 'tool-reset',
          label: 'Reset View',
          type: 'command',
          commands: [
            {
              commandName: 'resetViewport',
              context: 'CORNERSTONE',
            },
          ],
          tooltip: 'Reset',
        },
        {
          id: 'rotate-right',
          icon: 'tool-rotate-right',
          label: 'Rotate Right',
          type: 'command',
          commands: [
            {
              commandName: 'rotateViewportCW',
              context: 'CORNERSTONE',
            },
          ],
          tooltip: 'Rotate +90',
        },
        {
          id: 'flipHorizontal',
          icon: 'tool-flip-horizontal',
          label: 'Flip Horizontal',
          type: 'command',
          commands: [
            {
              commandName: 'flipViewportHorizontal',
              context: 'CORNERSTONE',
            },
          ],
          tooltip: 'Flip Horizontal',
        },
        {
          id: 'invert',
          icon: 'tool-invert',
          label: 'Invert',
          type: 'command',
          commands: [
            {
              commandName: 'invertViewport',
              context: 'CORNERSTONE',
            },
          ],
          tooltip: 'Invert Colors',
        },
        {
          id: 'Cine',
          icon: 'tool-cine',
          label: 'Cine',
          type: 'command',
          commands: [
            {
              commandName: 'toggleCine',
              context: 'CORNERSTONE',
            },
          ],
          tooltip: 'Cine',
        },
        {
          id: 'Magnify',
          icon: 'tool-magnify',
          label: 'Magnify',
          type: 'tool',
          commands: [
            {
              commandName: 'setToolActive',
              commandOptions: {
                toolName: 'Magnify',
              },
              context: 'CORNERSTONE',
            },
          ],
          tooltip: 'Magnify',
        },
      ],
    },
  },
];

export default toolbarButtons;

