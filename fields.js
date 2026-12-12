/**
 * Form definitions for the viewer.
 *
 * Each path points into the UAD.js canonical record (Uad36Record). The viewer
 * never reads or writes XML fields directly; it edits the record and lets
 * UAD.js compose the XML.
 */

const select = (...values) => [
  { value: '', label: 'Not set' },
  ...values.map((value) => ({ value, label: value }))
];

const ratings = (prefix) => select(`${prefix}1`, `${prefix}2`, `${prefix}3`, `${prefix}4`, `${prefix}5`, `${prefix}6`);

export const SECTIONS = [
  {
    id: 'report',
    title: 'Report',
    groups: [
      {
        title: 'Report',
        fields: [
          { path: 'metadata.appraisalId', label: 'File / appraisal ID' },
          { path: 'metadata.effectiveDate', label: 'Effective date', hint: 'YYYY-MM-DD' },
          { path: 'metadata.reportDate', label: 'Report date', hint: 'YYYY-MM-DD' }
        ]
      }
    ]
  },
  {
    id: 'parties',
    title: 'Parties and contract',
    groups: [
      {
        title: 'Lender and AMC',
        fields: [
          { path: 'assignment.lenderName', label: 'Lender' },
          { path: 'assignment.lenderAddress', label: 'Lender address' },
          { path: 'assignment.amcName', label: 'AMC' },
          {
            path: 'assignment.borrowerNames',
            label: 'Borrower names',
            type: 'list',
            hint: 'Separate names with commas'
          }
        ]
      },
      {
        title: 'Appraiser',
        fields: [
          { path: 'assignment.appraiser.name', label: 'Name' },
          { path: 'assignment.appraiser.licenseId', label: 'License ID' },
          { path: 'assignment.appraiser.licenseType', label: 'License type' },
          { path: 'assignment.appraiser.state', label: 'State' },
          { path: 'assignment.appraiser.companyName', label: 'Company' }
        ]
      },
      {
        title: 'Contract',
        fields: [
          { path: 'assignment.contract.salePrice', label: 'Sale price', type: 'number' },
          { path: 'assignment.contract.contractDate', label: 'Contract date', hint: 'YYYY-MM-DD' },
          { path: 'assignment.contract.isArmLength', label: 'Arm’s length', type: 'tri' },
          { path: 'assignment.contract.concessionAmount', label: 'Concession amount', type: 'number' }
        ]
      }
    ]
  },
  {
    id: 'subject',
    title: 'Subject property',
    groups: [
      {
        title: 'Address',
        fields: [
          { path: 'subject.address.street', label: 'Street' },
          { path: 'subject.address.unit', label: 'Unit' },
          { path: 'subject.address.city', label: 'City' },
          { path: 'subject.address.state', label: 'State' },
          { path: 'subject.address.zip', label: 'ZIP' },
          { path: 'subject.address.county', label: 'County' }
        ]
      },
      {
        title: 'Identification',
        fields: [
          { path: 'subject.legalDescription', label: 'Legal description', type: 'textarea' },
          { path: 'subject.parcelId', label: 'Parcel ID' }
        ]
      },
      {
        title: 'Property',
        fields: [
          {
            path: 'subject.propertyType',
            label: 'Property type',
            type: 'select',
            options: select('SingleFamily', 'Condo', 'Cooperative', 'PUD', 'MultiFamily', 'ManufacturedHome')
          },
          { path: 'subject.unitCount', label: 'Unit count', type: 'number' }
        ]
      },
      {
        title: 'Condo / HOA',
        fields: [
          { path: 'subject.condo.projectName', label: 'Project name' },
          { path: 'subject.condo.hoaDues', label: 'HOA dues', type: 'number' },
          { path: 'subject.condo.hoaPeriod', label: 'HOA period' },
          { path: 'subject.condo.unitsInProject', label: 'Units in project', type: 'number' },
          { path: 'subject.condo.projectPhase', label: 'Project phase' }
        ]
      },
      {
        title: 'Manufactured home',
        fields: [
          { path: 'subject.manufactured.hudTag', label: 'HUD tag' },
          { path: 'subject.manufactured.serialNumber', label: 'Serial number' },
          { path: 'subject.manufactured.titleNumber', label: 'Title number' },
          { path: 'subject.manufactured.foundationType', label: 'Foundation type' }
        ]
      }
    ],
    repeats: ['rentSchedule']
  },
  {
    id: 'site',
    title: 'Site and neighborhood',
    groups: [
      {
        title: 'Site',
        fields: [
          { path: 'site.areaSqFt', label: 'Site area (sq ft)', type: 'number' },
          { path: 'site.areaDescription', label: 'Area description' },
          { path: 'site.zoningCode', label: 'Zoning code' },
          {
            path: 'site.zoningCompliance',
            label: 'Zoning compliance',
            type: 'select',
            options: select('Legal', 'LegalNonconforming', 'Illegal')
          }
        ]
      },
      {
        title: 'Neighborhood',
        fields: [
          { path: 'neighborhood.name', label: 'Name' },
          { path: 'neighborhood.locationType', label: 'Location type' },
          { path: 'neighborhood.builtUp', label: 'Built up' },
          { path: 'neighborhood.propertyValuesTrend', label: 'Property values trend' }
        ]
      },
      {
        title: 'Market trend',
        fields: [
          { path: 'neighborhood.marketTrend.months', label: 'Months', type: 'number' },
          { path: 'neighborhood.marketTrend.medianSalePrice', label: 'Median sale price', type: 'number' },
          { path: 'neighborhood.marketTrend.daysOnMarket', label: 'Days on market', type: 'number' },
          { path: 'neighborhood.marketTrend.supplyMonths', label: 'Supply (months)', type: 'number' },
          { path: 'neighborhood.marketTrend.activeListings', label: 'Active listings', type: 'number' },
          { path: 'neighborhood.marketTrend.totalSales', label: 'Total sales', type: 'number' }
        ]
      }
    ]
  },
  {
    id: 'improvements',
    title: 'Improvements',
    groups: [
      {
        title: 'Overall ratings',
        fields: [
          { path: 'improvements.overallQuality', label: 'Quality', type: 'select', options: ratings('Q') },
          { path: 'improvements.overallCondition', label: 'Condition', type: 'select', options: ratings('C') }
        ]
      }
    ],
    repeats: ['structures']
  },
  {
    id: 'comparables',
    title: 'Sales comparison',
    groups: [
      {
        title: 'Comments',
        fields: [{ path: 'salesComparison.comments', label: 'Sales comparison comments', type: 'textarea' }]
      }
    ],
    repeats: ['comparables']
  },
  {
    id: 'reconciliation',
    title: 'Reconciliation',
    groups: [
      {
        title: 'Values',
        fields: [
          { path: 'reconciliation.indicatedValue', label: 'Indicated value', type: 'number' },
          { path: 'reconciliation.salesComparisonValue', label: 'Sales comparison value', type: 'number' },
          { path: 'reconciliation.costApproachValue', label: 'Cost approach value', type: 'number' },
          { path: 'reconciliation.incomeApproachValue', label: 'Income approach value', type: 'number' }
        ]
      },
      {
        title: 'Comments',
        fields: [
          {
            path: 'reconciliation.asIsCondition',
            label: 'As-is condition',
            type: 'select',
            options: ratings('C')
          },
          { path: 'reconciliation.finalComments', label: 'Final comments', type: 'textarea' }
        ]
      }
    ]
  },
  {
    id: 'addenda',
    title: 'Addenda',
    intro: 'Addenda are comments. A UAD 2.6 save moves them into the Additional Features addendum.',
    repeats: ['addenda']
  },
  {
    id: 'attachments',
    title: 'Embedded documents',
    custom: 'attachments',
    intro: 'Photos and files inside the XML. They are passed to the saved file unchanged.'
  },
  {
    id: 'unmapped',
    title: 'Unmapped fields',
    intro:
      'Fields that UAD.js could not map to a named model field. Their values are kept and written back on save. Edit a value only when you need to correct it.',
    repeats: ['unmappedFields']
  }
];

export const REPEATS = {
  rentSchedule: {
    id: 'rentSchedule',
    base: 'subject.rentSchedule',
    title: 'Rent schedule',
    addLabel: 'Add unit',
    emptyText: 'No rent schedule. Add one for a 2–4 unit property.',
    itemTitle: (item, index) => (item.unit ? `Unit: ${item.unit}` : `Unit ${index + 1}`),
    fields: [
      { key: 'unit', label: 'Unit' },
      { key: 'monthlyRent', label: 'Monthly rent', type: 'number' },
      { key: 'leaseTerm', label: 'Lease term' }
    ]
  },
  structures: {
    id: 'structures',
    base: 'improvements.structures',
    title: 'Structures',
    addLabel: 'Add structure',
    emptyText: 'No structure found. Add the primary dwelling to edit its size and rooms.',
    itemTitle: (item, index) => {
      const name = item.structureType || `Structure ${index + 1}`;
      const extra = item.glaSqFt ? `${item.glaSqFt} sq ft` : item.yearBuilt ? `${item.yearBuilt}` : '';
      return extra ? `${name} · ${extra}` : name;
    },
    fields: [
      { key: 'structureType', label: 'Structure type' },
      { key: 'yearBuilt', label: 'Year built', type: 'number' },
      { key: 'glaSqFt', label: 'GLA (sq ft)', type: 'number' },
      { key: 'totalRooms', label: 'Total rooms', type: 'number' },
      { key: 'bedrooms', label: 'Bedrooms', type: 'number' },
      { key: 'bathrooms', label: 'Bathrooms', type: 'number' },
      { key: 'qualityRating', label: 'Quality', type: 'select', options: ratings('Q') },
      { key: 'conditionRating', label: 'Condition', type: 'select', options: ratings('C') }
    ],
    defects: {
      base: 'defects',
      addLabel: 'Add defect',
      emptyText: 'No defects on this structure.',
      title: 'Defects',
      fields: [
        { key: 'component', label: 'Component' },
        { key: 'severity', label: 'Severity' },
        { key: 'description', label: 'Description' },
        { key: 'costToRepair', label: 'Cost to repair', type: 'number' }
      ]
    }
  },
  comparables: {
    id: 'comparables',
    base: 'salesComparison.comparables',
    title: 'Comparables',
    addLabel: 'Add comparable',
    emptyText: 'No comps found. Add a comparable to fill the grid.',
    itemTitle: (item, index) => {
      const street = item.address?.street || '';
      return `Comparable ${item.index ?? index + 1}${street ? ` · ${street}` : ''}`;
    },
    groups: [
      {
        title: 'Address',
        fields: [
          { key: 'address.street', label: 'Street' },
          { key: 'address.city', label: 'City' },
          { key: 'address.state', label: 'State' },
          { key: 'address.zip', label: 'ZIP' }
        ]
      },
      {
        title: 'Sale',
        fields: [
          { key: 'salePrice', label: 'Sale price', type: 'number' },
          { key: 'saleDate', label: 'Sale date', hint: 'YYYY-MM' },
          { key: 'saleType', label: 'Sale type' },
          { key: 'dataSource', label: 'Data source' },
          { key: 'verificationSource', label: 'Verification source' }
        ]
      },
      {
        title: 'Physical',
        fields: [
          { key: 'glaSqFt', label: 'GLA (sq ft)', type: 'number' },
          { key: 'bedrooms', label: 'Bedrooms', type: 'number' },
          { key: 'bathrooms', label: 'Bathrooms', type: 'number' },
          { key: 'yearBuilt', label: 'Year built', type: 'number' },
          { key: 'lotSizeSqFt', label: 'Lot size (sq ft)', type: 'number' },
          { key: 'garageSpaces', label: 'Garage spaces', type: 'number' },
          { key: 'basementFinishedSqFt', label: 'Finished basement (sq ft)', type: 'number' }
        ]
      },
      {
        title: 'Ratings and adjustments',
        fields: [
          { key: 'view', label: 'View' },
          { key: 'location', label: 'Location' },
          { key: 'condition', label: 'Condition' },
          { key: 'quality', label: 'Quality' },
          { key: 'netAdjustment', label: 'Net adjustment', type: 'number' },
          { key: 'adjustedSalePrice', label: 'Adjusted sale price', type: 'number' },
          { key: 'proximityMiles', label: 'Proximity (miles)', type: 'number' },
          { key: 'weight', label: 'Weight' }
        ]
      }
    ]
  },
  addenda: {
    id: 'addenda',
    base: 'addenda',
    title: 'Addenda',
    addLabel: 'Add addendum',
    emptyText: 'No addenda.',
    itemTitle: (item, index) => item.title || `Addendum ${index + 1}`,
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'text', label: 'Text', type: 'textarea' }
    ]
  },
  unmappedFields: {
    id: 'unmappedFields',
    base: 'unmappedFields',
    title: 'Unmapped fields',
    addLabel: '',
    emptyText: 'Every field in this file fits the named model. Nothing is unmapped.',
    pathLine: true,
    itemTitle: (item) => item.label || item.path || 'Field',
    // Base64 placeholders are shown in Embedded documents, not as raw values.
    hide: (item) => /^@@UADJS_B64_.*@@$/.test(String(item.value || '')),
    fields: [{ key: 'value', label: 'Value' }]
  }
};

/** Build a blank repeated item for the Add button. */
export function blankItem(id) {
  if (id === 'structures') {
    return {
      structureType: 'PrimaryDwelling',
      yearBuilt: null,
      glaSqFt: null,
      totalRooms: null,
      bedrooms: null,
      bathrooms: null,
      conditionRating: '',
      qualityRating: '',
      defects: []
    };
  }
  if (id === 'comparables') {
    return {
      index: null,
      address: { street: '', city: '', state: '', zip: '' },
      salePrice: null,
      saleDate: '',
      saleType: '',
      dataSource: '',
      verificationSource: '',
      glaSqFt: null,
      bedrooms: null,
      bathrooms: null,
      yearBuilt: null,
      lotSizeSqFt: null,
      garageSpaces: null,
      basementFinishedSqFt: null,
      view: '',
      location: '',
      condition: '',
      quality: '',
      netAdjustment: null,
      adjustedSalePrice: null,
      proximityMiles: null,
      weight: ''
    };
  }
  if (id === 'rentSchedule') return { unit: '', monthlyRent: null, leaseTerm: '' };
  if (id === 'addenda') return { title: '', text: '' };
  if (id === 'defects') return { component: '', severity: '', description: '', costToRepair: null };
  return {};
}
