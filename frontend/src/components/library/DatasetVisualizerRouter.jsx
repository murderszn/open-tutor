import { useMemo } from 'react';
import { parseCsvObjects, parseJsonRecords } from '../../lib/datasetParser.js';
import PeriodicTableExplorer from './PeriodicTableExplorer.jsx';
import SolarSystemExplorer from './SolarSystemExplorer.jsx';
import USStatesExplorer from './USStatesExplorer.jsx';
import USPresidentsTimeline from './USPresidentsTimeline.jsx';
import WorldCountriesExplorer from './WorldCountriesExplorer.jsx';
import GenericDataTable from './GenericDataTable.jsx';
import '../../styles/catalog-library.css';

export default function DatasetVisualizerRouter({ path = '', rawBody = '' }) {
  const lower = String(path).toLowerCase();

  const genericParsed = useMemo(() => {
    if (lower.endsWith('.json')) {
      return parseJsonRecords(rawBody);
    }
    if (lower.endsWith('.csv')) {
      return parseCsvObjects(rawBody);
    }
    return null;
  }, [lower, rawBody]);

  if (lower.endsWith('periodic_table_elements.csv')) {
    return <PeriodicTableExplorer rawBody={rawBody} />;
  }
  if (lower.endsWith('solar_system_planets.csv')) {
    return <SolarSystemExplorer rawBody={rawBody} />;
  }
  if (lower.endsWith('us_states.csv')) {
    return <USStatesExplorer rawBody={rawBody} />;
  }
  if (lower.endsWith('us_presidents.csv')) {
    return <USPresidentsTimeline rawBody={rawBody} />;
  }
  if (lower.endsWith('un_countries.csv')) {
    return <WorldCountriesExplorer rawBody={rawBody} isJson={false} />;
  }
  if (lower.endsWith('un_countries.json')) {
    return <WorldCountriesExplorer rawBody={rawBody} isJson />;
  }

  if (genericParsed && genericParsed.headers.length > 0) {
    const title = path.split('/').pop() || 'Dataset Explorer';
    return (
      <GenericDataTable
        headers={genericParsed.headers}
        rows={genericParsed.rows}
        rawBody={rawBody}
        title={title}
      />
    );
  }

  return <pre className="document-data">{rawBody}</pre>;
}
