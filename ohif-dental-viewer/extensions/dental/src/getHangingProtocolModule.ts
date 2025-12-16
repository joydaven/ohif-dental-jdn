/**
 * Dental 2x2 Hanging Protocol
 * Top-left: Current image
 * Top-right: Prior exam (same modality)
 * Bottom: Bitewing placeholders
 */

const dental2x2Protocol = {
  id: 'dental2x2',
  name: 'Dental 2x2',
  locked: true,
  hasUpdatedPriorsInformation: false,
  createdDate: '2024-01-01T00:00:00.000Z',
  modifiedDate: '2024-01-01T00:00:00.000Z',
  availableTo: {},
  editableBy: {},
  protocolMatchingRules: [
    {
      id: 'dental2x2Rule',
      weight: 25,
      attribute: 'ModalitiesInStudy',
      constraint: {
        contains: {
          value: ['CR', 'DX', 'IO', 'PX'],
        },
      },
      required: false,
    },
  ],
  displaySetSelectors: {
    currentImageSelector: {
      seriesMatchingRules: [
        {
          weight: 1,
          attribute: 'Modality',
          constraint: {
            equals: {
              value: 'CR',
            },
          },
          required: false,
        },
        {
          weight: 1,
          attribute: 'Modality',
          constraint: {
            equals: {
              value: 'DX',
            },
          },
          required: false,
        },
        {
          weight: 1,
          attribute: 'SeriesDescription',
          constraint: {
            contains: {
              value: 'current',
            },
          },
          required: false,
        },
      ],
    },
    priorImageSelector: {
      seriesMatchingRules: [
        {
          weight: 1,
          attribute: 'SeriesDescription',
          constraint: {
            contains: {
              value: 'prior',
            },
          },
          required: false,
        },
      ],
      studyMatchingRules: [
        {
          attribute: 'StudyDate',
          constraint: {
            relativeDateCriteria: {
              type: 'before',
              value: 0,
            },
          },
          required: false,
        },
      ],
    },
    bitewingSelector1: {
      seriesMatchingRules: [
        {
          weight: 1,
          attribute: 'SeriesDescription',
          constraint: {
            contains: {
              value: 'bitewing',
            },
          },
          required: false,
        },
      ],
    },
    bitewingSelector2: {
      seriesMatchingRules: [
        {
          weight: 1,
          attribute: 'SeriesDescription',
          constraint: {
            contains: {
              value: 'bitewing',
            },
          },
          required: false,
        },
      ],
    },
  },
  stages: [
    {
      id: 'dental2x2Stage',
      name: 'Dental 2x2 Layout',
      viewportStructure: {
        layoutType: 'grid',
        properties: {
          rows: 2,
          columns: 2,
        },
      },
      viewports: [
        {
          viewportOptions: {
            viewportId: 'currentImage',
            viewportType: 'stack',
            orientation: 'axial',
            initialImageOptions: {
              index: 0,
              preset: 'first',
            },
            syncGroups: [
              {
                type: 'voi',
                id: 'dental2x2VOISync',
                source: true,
                target: true,
              },
            ],
          },
          displaySets: [
            {
              id: 'currentImageSelector',
            },
          ],
        },
        {
          viewportOptions: {
            viewportId: 'priorImage',
            viewportType: 'stack',
            orientation: 'axial',
            initialImageOptions: {
              index: 0,
              preset: 'first',
            },
            syncGroups: [
              {
                type: 'voi',
                id: 'dental2x2VOISync',
                source: true,
                target: true,
              },
            ],
          },
          displaySets: [
            {
              id: 'priorImageSelector',
            },
          ],
        },
        {
          viewportOptions: {
            viewportId: 'bitewing1',
            viewportType: 'stack',
            orientation: 'axial',
            initialImageOptions: {
              index: 0,
              preset: 'first',
            },
          },
          displaySets: [
            {
              id: 'bitewingSelector1',
            },
          ],
        },
        {
          viewportOptions: {
            viewportId: 'bitewing2',
            viewportType: 'stack',
            orientation: 'axial',
            initialImageOptions: {
              index: 0,
              preset: 'first',
            },
          },
          displaySets: [
            {
              id: 'bitewingSelector2',
            },
          ],
        },
      ],
    },
  ],
  numberOfPriorsReferenced: 1,
};

function getHangingProtocolModule() {
  return [
    {
      name: 'dental2x2',
      protocol: dental2x2Protocol,
    },
  ];
}

export default getHangingProtocolModule;

