import React, { createContext, useContext, useEffect, useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import CattleList from './components/CattleList';
import CattleDetail from './components/CattleDetail';
import HealthCheck from './components/HealthCheck';
import AddCattle from './components/AddCattle';
import Settings from './components/Settings';
import { AppData, Cattle, HealthLog, VaccinationRecord, VaccineType, BreedingRecord } from './types';
import { loadData, saveData } from './services/storage';

// Context Definition
interface AppContextType {
  data: AppData;
  addCattle: (cattle: Cattle) => void;
  updateCattle: (cattle: Cattle) => void;
  deleteCattle: (id: string) => void; // Added
  addHealthLog: (log: HealthLog) => void;
  addVaccination: (record: VaccinationRecord) => void;
  updateVaccination: (record: VaccinationRecord) => void;
  addBreedingRecord: (record: BreedingRecord) => void;
  setVaccineTypes: (types: VaccineType[]) => void;
  setBullDictionary: (bulls: string[]) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppData = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppData must be used within AppProvider");
  return context;
};

const App: React.FC = () => {
  const [data, setData] = useState<AppData>(loadData());

  useEffect(() => {
    saveData(data);
  }, [data]);

  // Actions
  const addCattle = (cattle: Cattle) => {
    setData(prev => ({ ...prev, cattle: [...prev.cattle, cattle] }));
  };

  const updateCattle = (cattle: Cattle) => {
    setData(prev => ({
      ...prev,
      cattle: prev.cattle.map(c => c.id === cattle.id ? cattle : c)
    }));
  };

  const deleteCattle = (id: string) => {
    setData(prev => ({
      ...prev,
      cattle: prev.cattle.filter(c => c.id !== id),
      // Clean up related data ideally, but keeping it simple implies just removing the cattle entry
      // This orphan data won't be shown in UI usually.
    }));
  };

  const addHealthLog = (log: HealthLog) => {
    setData(prev => ({ ...prev, healthLogs: [...prev.healthLogs, log] }));
  };

  const addVaccination = (record: VaccinationRecord) => {
    setData(prev => ({ ...prev, vaccinations: [...prev.vaccinations, record] }));
  };
  
  const updateVaccination = (record: VaccinationRecord) => {
      setData(prev => ({
          ...prev,
          vaccinations: prev.vaccinations.map(v => v.cattleId === record.cattleId && v.vaccineId === record.vaccineId ? record : v)
      }));
  };
  
  const addBreedingRecord = (record: BreedingRecord) => {
      setData(prev => ({ ...prev, breedingRecords: [...prev.breedingRecords, record] }));
  };

  const setVaccineTypes = (types: VaccineType[]) => {
    setData(prev => ({ ...prev, vaccineTypes: types }));
  };

  const setBullDictionary = (bulls: string[]) => {
    setData(prev => ({ ...prev, bullDictionary: bulls }));
  };

  return (
    <AppContext.Provider value={{ data, addCattle, updateCattle, deleteCattle, addHealthLog, addVaccination, updateVaccination, addBreedingRecord, setVaccineTypes, setBullDictionary }}>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="cattle" element={<CattleList />} />
            <Route path="cattle/:id" element={<CattleDetail />} />
            <Route path="add" element={<AddCattle />} />
            <Route path="health" element={<HealthCheck />} />
            <Route path="health/check" element={<HealthCheck />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppContext.Provider>
  );
};

export default App;