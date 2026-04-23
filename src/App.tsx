import { Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import Dashboard from '@/pages/Dashboard'
import Inventory from '@/pages/Inventory'
import AddSpool from '@/pages/AddSpool'
import SpoolDetail from '@/pages/SpoolDetail'
import Scanner from '@/pages/Scanner'
import PurchaseList from '@/pages/PurchaseList'
import SettingsRollers from '@/pages/SettingsRollers'
import SettingsThresholds from '@/pages/SettingsThresholds'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/add" element={<AddSpool />} />
        <Route path="/spool/:rollNumber" element={<SpoolDetail />} />
        <Route path="/scan" element={<Scanner />} />
        <Route path="/purchase" element={<PurchaseList />} />
        <Route path="/settings/rollers" element={<SettingsRollers />} />
        <Route path="/settings/thresholds" element={<SettingsThresholds />} />
      </Route>
    </Routes>
  )
}
