import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import { API } from "../../api/config";
import StatCard from "../../components/StatCard";
import AreaChart from "../../components/AreaChart";
import BarChart from "../../components/BarChart";
import OrdersTable from "../../components/OrdersTable";

export default function Dashboard() {
  const [stats, setStats] = useState([]);
  const [areaData, setAreaData] = useState([]);
  const [bars, setBars] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      const storeId = decoded.store_id;

      axios
        .get(API.GET_DASHBOARD(storeId), {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setStats(res.data.stats);
          setAreaData(res.data.areaData);
          setBars(res.data.bars);
          setOrders(res.data.orders);
        })
        .catch((err) => console.error(err));
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <StatCard
            key={s.label}
            label={s.label}
            value={s.value}
            delta={s.delta}
            icon={s.icon}
            accent={s.accent}
          />
        ))}
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <AreaChart data={areaData} />
        </div>
        <div className="lg:col-span-1">
          <BarChart items={bars} />
        </div>
      </section>

      {/* Orders table */}
      <section>
        <OrdersTable orders={orders} />
      </section>
    </div>
  );
}
