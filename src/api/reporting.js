/**
 * Reporting API methods
 */

/**
 * Helper function for getting report data with pagination
 * @private
 */
async function _getData(options) {
  const {
    dataType,
    startDate,
    endDate,
    sortField,
    sortOrder,
    conditions,
    noMetrics,
    returnRowTotals,
    returnGrandTotals,
    offset,
    limit,
    dateRange = null,
    name = null,
    granularity = null,
    campaignId = null,
    adgroupId = null,
    groupBy = null
  } = options;
  
  const rows = [];
  const grandTotals = [];
  const pageLimit = limit === 0 ? 25000 : limit;
  let currentOffset = offset;
  
  while (true) {
    let data, endpoint;
    
    if (dataType === 'impression_share_report') {
      data = {
        name,
        startTime: startDate,
        endTime: endDate,
        granularity
      };
      
      if (conditions.length > 0) {
        data.selector = { conditions };
      }
      
      if (dateRange !== null) {
        data.dateRange = dateRange;
      }
      
      endpoint = 'custom-reports';
      const response = await this.apiCall(endpoint, { method: 'POST', data });
      return response?.data || null;
    }
    
    // Build standard report request data
    data = {
      startTime: startDate,
      endTime: endDate,
      selector: {
        orderBy: [{ field: sortField, sortOrder: sortOrder }],
        conditions: conditions,
        pagination: { offset: currentOffset, limit: pageLimit }
      },
      timeZone: 'UTC',
      returnRecordsWithNoMetrics: noMetrics,
      returnRowTotals,
      returnGrandTotals
    };
    
    if (granularity !== null) {
      data.granularity = granularity;
    }
    
    if (groupBy !== null) {
      data.groupBy = [groupBy];
    }
    
    // Determine endpoint based on data type
    switch (dataType) {
      case 'campaigns':
        endpoint = 'reports/campaigns';
        break;
      case 'adgroups':
        endpoint = `reports/campaigns/${campaignId}/adgroups`;
        break;
      case 'creativesets':
        endpoint = `reports/campaigns/${campaignId}/creativesets`;
        break;
      case 'ads':
        endpoint = `reports/campaigns/${campaignId}/ads`;
        break;
      case 'keywords':
        endpoint = `reports/campaigns/${campaignId}/keywords`;
        break;
      case 'keywords_adgroup':
        endpoint = `reports/campaigns/${campaignId}/adgroups/${adgroupId}/keywords`;
        break;
      case 'searchterms':
        if (this.apiVersion === 'v5') {
          data.timeZone = 'ORTZ';
        }
        endpoint = `reports/campaigns/${campaignId}/searchterms`;
        break;
      case 'searchterms_adgroup':
        if (this.apiVersion === 'v5') {
          data.timeZone = 'ORTZ';
        }
        endpoint = `reports/campaigns/${campaignId}/adgroups/${adgroupId}/searchterms`;
        break;
      default:
        throw new Error(`Unknown data type: ${dataType}`);
    }
    
    const response = await this.apiCall(endpoint, { method: 'POST', data });
    
    if (!response || !response.data || !response.data.reportingDataResponse) {
      return null;
    }
    
    // Safely handle row data (might be array or single object)
    const rowData = response.data.reportingDataResponse.row;
    if (rowData) {
      if (Array.isArray(rowData)) {
        rows.push(...rowData);
      } else {
        rows.push(rowData);
      }
    }
    
    // Safely handle grandTotals data
    if (returnGrandTotals && response.data.reportingDataResponse.grandTotals) {
      const grandTotalsData = response.data.reportingDataResponse.grandTotals;
      if (Array.isArray(grandTotalsData)) {
        grandTotals.push(...grandTotalsData);
      } else {
        grandTotals.push(grandTotalsData);
      }
    }
    
    const totalResults = response.pagination?.totalResults || 0;
    currentOffset = rows.length;
    
    if (limit > 0 && rows.length >= limit) break;
    if (rows.length >= totalResults) break;
  }
  
  return returnGrandTotals ? { rows, grandTotals } : rows;
}

// Campaign Reports
async function getCampaignsReportByDate(
  startDate,
  endDate,
  sortField = 'countryOrRegion',
  sortOrder = 'ASCENDING',
  conditions = [],
  groupBy = 'countryOrRegion',
  returnRecordsWithNoMetrics = true,
  returnRowTotals = true,
  returnGrandTotals = true,
  granularity = null,
  offset = 0,
  limit = 0
) {
  return await _getData.call(this, {
    dataType: 'campaigns',
    startDate,
    endDate,
    sortField,
    sortOrder,
    conditions,
    groupBy,
    noMetrics: returnRecordsWithNoMetrics,
    returnRowTotals,
    returnGrandTotals,
    granularity,
    offset,
    limit
  });
}

// Ad Group Reports
async function getAdgroupsReportByDate(
  campaignId,
  startDate,
  endDate,
  sortField = 'adGroupId',
  sortOrder = 'ASCENDING',
  conditions = [],
  returnRecordsWithNoMetrics = true,
  returnRowTotals = true,
  returnGrandTotals = true,
  granularity = null,
  groupBy = null,
  offset = 0,
  limit = 0
) {
  return await _getData.call(this, {
    dataType: 'adgroups',
    campaignId,
    startDate,
    endDate,
    sortField,
    sortOrder,
    conditions,
    noMetrics: returnRecordsWithNoMetrics,
    returnRowTotals,
    returnGrandTotals,
    granularity,
    groupBy,
    offset,
    limit
  });
}

// Keywords Reports
async function getKeywordsReportByDate(
  campaignId,
  startDate,
  endDate,
  sortField = 'adGroupId',
  sortOrder = 'ASCENDING',
  conditions = [],
  returnRecordsWithNoMetrics = true,
  returnRowTotals = true,
  returnGrandTotals = true,
  granularity = null,
  groupBy = null,
  offset = 0,
  limit = 0
) {
  return await _getData.call(this, {
    dataType: 'keywords',
    campaignId,
    startDate,
    endDate,
    sortField,
    sortOrder,
    conditions,
    noMetrics: returnRecordsWithNoMetrics,
    returnRowTotals,
    returnGrandTotals,
    granularity,
    groupBy,
    offset,
    limit
  });
}

async function getKeywordLevelWithinAdgroupReportByDate(
  campaignId,
  adgroupId,
  startDate,
  endDate,
  sortField = 'adGroupId',
  sortOrder = 'ASCENDING',
  conditions = [],
  returnRecordsWithNoMetrics = true,
  returnRowTotals = true,
  returnGrandTotals = true,
  granularity = null,
  groupBy = null,
  offset = 0,
  limit = 0
) {
  return await _getData.call(this, {
    dataType: 'keywords_adgroup',
    campaignId,
    adgroupId,
    startDate,
    endDate,
    sortField,
    sortOrder,
    conditions,
    noMetrics: returnRecordsWithNoMetrics,
    returnRowTotals,
    returnGrandTotals,
    granularity,
    groupBy,
    offset,
    limit
  });
}

// Search Terms Reports
async function getSearchtermsReportByDate(
  campaignId,
  startDate,
  endDate,
  sortField = 'adGroupId',
  sortOrder = 'ASCENDING',
  conditions = [],
  returnRecordsWithNoMetrics = false,
  returnRowTotals = true,
  returnGrandTotals = true,
  granularity = null,
  groupBy = null,
  offset = 0,
  limit = 0
) {
  return await _getData.call(this, {
    dataType: 'searchterms',
    campaignId,
    startDate,
    endDate,
    sortField,
    sortOrder,
    conditions,
    noMetrics: returnRecordsWithNoMetrics,
    returnRowTotals,
    returnGrandTotals,
    granularity,
    groupBy,
    offset,
    limit
  });
}

async function getSearchtermLevelWithinAdgroupReportByDate(
  campaignId,
  adgroupId,
  startDate,
  endDate,
  sortField = 'adGroupId',
  sortOrder = 'ASCENDING',
  conditions = [],
  returnRecordsWithNoMetrics = false,
  returnRowTotals = true,
  returnGrandTotals = true,
  granularity = null,
  groupBy = null,
  offset = 0,
  limit = 0
) {
  return await _getData.call(this, {
    dataType: 'searchterms_adgroup',
    campaignId,
    adgroupId,
    startDate,
    endDate,
    sortField,
    sortOrder,
    conditions,
    noMetrics: returnRecordsWithNoMetrics,
    returnRowTotals,
    returnGrandTotals,
    granularity,
    groupBy,
    offset,
    limit
  });
}

// Creative Sets Reports (DEPRECATED)
async function getCreativesetsReportByDate(
  campaignId,
  startDate,
  endDate,
  sortField = 'adGroupId',
  sortOrder = 'ASCENDING',
  conditions = [],
  returnRecordsWithNoMetrics = true,
  returnRowTotals = true,
  returnGrandTotals = true,
  granularity = null,
  groupBy = null,
  offset = 0,
  limit = 0
) {
  return await _getData.call(this, {
    dataType: 'creativesets',
    campaignId,
    startDate,
    endDate,
    sortField,
    sortOrder,
    conditions,
    noMetrics: returnRecordsWithNoMetrics,
    returnRowTotals,
    returnGrandTotals,
    granularity,
    groupBy,
    offset,
    limit
  });
}

// Ad Level Reports
async function getAdLevelReportByDate(
  campaignId,
  startDate,
  endDate,
  sortField = 'adGroupId',
  sortOrder = 'ASCENDING',
  conditions = [],
  returnRecordsWithNoMetrics = true,
  returnRowTotals = true,
  returnGrandTotals = true,
  granularity = null,
  groupBy = null,
  offset = 0,
  limit = 0
) {
  return await _getData.call(this, {
    dataType: 'ads',
    campaignId,
    startDate,
    endDate,
    sortField,
    sortOrder,
    conditions,
    noMetrics: returnRecordsWithNoMetrics,
    returnRowTotals,
    returnGrandTotals,
    granularity,
    groupBy,
    offset,
    limit
  });
}

// Impression Share Reports
async function impressionShareReports(
  startDate,
  endDate,
  dateRange = null,
  name = 'impression_share_API_report_example_1',
  sortField = 'adamId',
  sortOrder = 'ASCENDING',
  conditions = [],
  returnRecordsWithNoMetrics = true,
  returnRowTotals = false,
  returnGrandTotals = false,
  granularity = 'DAILY',
  groupBy = null,
  offset = 0,
  limit = 0
) {
  return await _getData.call(this, {
    dataType: 'impression_share_report',
    name,
    dateRange,
    startDate,
    endDate,
    sortField,
    sortOrder,
    conditions,
    noMetrics: returnRecordsWithNoMetrics,
    returnRowTotals,
    returnGrandTotals,
    granularity,
    groupBy,
    offset,
    limit
  });
}

async function getSingleImpressionShareReport(reportId) {
  return await this.apiCall(`custom-reports/${reportId}/`, { method: 'GET' });
}

async function getAllImpressionShareReports(field = 'creationTime', limit = 20, offset = 0, sortOrder = 'DESCENDING') {
  const params = {
    offset,
    limit,
    field,
    sortOrder
  };
  
  return await this.apiCall('custom-reports', { method: 'GET', params });
}

module.exports = {
  getCampaignsReportByDate,
  getAdgroupsReportByDate,
  getKeywordsReportByDate,
  getKeywordLevelWithinAdgroupReportByDate,
  getSearchtermsReportByDate,
  getSearchtermLevelWithinAdgroupReportByDate,
  getCreativesetsReportByDate,
  getAdLevelReportByDate,
  impressionShareReports,
  getSingleImpressionShareReport,
  getAllImpressionShareReports
};
