import { useState, useEffect } from 'react';
import { BarChart3, PieChart, TrendingUp, ArrowRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../lib/api';

const data = [
  { name: 'Jan', uv: 10 },
  { name: 'Feb', uv: 5 },
  { name: 'Mar', uv: 15 },
  { name: 'Apr', uv: 10 },
  { name: 'May', uv: 25 },
  { name: 'Jun', uv: 35 },
  { name: 'Jul', uv: 30 },
  { name: 'Aug', uv: 35 },
  { name: 'Sep', uv: 50 },
  { name: 'Oct', uv: 45 },
  { name: 'Nov', uv: 25 },
  { name: 'Dec', uv: 25 },
  { name: 'Jan', uv: 35 },
  { name: 'Feb', uv: 25 },
];

interface StatCardProps {
  title: string;
  value: string | number;
  type: 'sales' | 'cost' | 'profit';
}

const StatCard = ({ title, value, type }: StatCardProps) => {
  const styles = {
    sales: { bg: 'bg-[#fff1f0]', iconBg: 'bg-[#ff9e9e]', icon: <BarChart3 className="text-white" size={20} /> },
    cost: { bg: 'bg-[#fff9eb]', iconBg: 'bg-[#ffc68f]', icon: <PieChart className="text-white" size={20} /> },
    profit: { bg: 'bg-[#eefcf4]', iconBg: 'bg-[#6ddc9e]', icon: <TrendingUp className="text-white" size={20} /> },
  }[type as 'sales' | 'cost' | 'profit'];

  return (
    <div className={`${styles.bg} rounded-[8px] p-[20px] flex items-center gap-[16px] flex-1`}>
      <div className={`w-[48px] h-[48px] rounded-full ${styles.iconBg} flex items-center justify-center`}>
        {styles.icon}
      </div>
      <div>
        <p className="text-[14px] text-gray-500 font-medium">{title}</p>
        <h3 className="text-[24px] font-bold text-[#1a1c29]">{value}</h3>
      </div>
    </div>
  );
};

interface DashboardProduct {
  id: number;
  productName: string;
  categoryName?: string;
  price?: number;
  images?: { imageUrl: string }[];
}

const Dashboard = () => {
  const [topProducts, setTopProducts] = useState<DashboardProduct[]>([]);

  useEffect(() => {
    const fetchTopProducts = async () => {
      try {
        const res = await api.get('/Product/get-products', {
          params: { PageNumber: 1, PageSize: 5 }
        });
        if (res.data?.data?.products) {
          setTopProducts(res.data.data.products);
        }
      } catch (error) {
        console.error("Failed to fetch products for dashboard", error);
      }
    };
    fetchTopProducts();
  }, []);

  return (
    <div className="flex flex-col gap-[24px]">
      <h1 className="text-[28px] font-bold text-[#1a1c29]">Dashboard</h1>

      <div className="flex gap-[20px]">
        <StatCard title="Sales" value="$152k" type="sales" />
        <StatCard title="Cost" value="$99.7k" type="cost" />
        <StatCard title="Profit" value="$32.1k" type="profit" />
      </div>

      <div className="flex gap-[20px]">
        <div className="flex-[2] min-w-0 bg-white rounded-[8px] p-[24px] border border-gray-200">
          <h3 className="text-[16px] font-bold text-[#1a1c29] mb-[24px]">Sales Revenue</h3>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2a64f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2a64f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip />
                <Area type="monotone" dataKey="uv" stroke="#2a64f6" strokeWidth={3} fillOpacity={1} fill="url(#colorUv)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex-[1] bg-white rounded-[8px] p-[24px] border border-gray-200">
          <div className="flex justify-between items-center mb-[20px]">
            <h3 className="text-[16px] font-bold text-[#1a1c29]">Top selling products</h3>
            <button className="text-[12px] font-semibold text-[#1a1c29] flex items-center gap-[4px]">
              See All <ArrowRight size={14} />
            </button>
          </div>
          <div className="flex flex-col gap-[20px]">
            {topProducts.length > 0 ? (
              topProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-[12px]">
                    <div className="w-[48px] h-[48px] bg-gray-100 rounded-[8px] flex items-center justify-center overflow-hidden">
                      {product.images && product.images.length > 0 ? (
                        <img 
                          src={`https://fastcard-1-o23z.onrender.com/Images/${product.images[0].imageUrl}`} 
                          alt={product.productName} 
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <span className="text-[20px]">🧴</span>
                      )}
                    </div>
                    <div>
                      <p className="text-[14px] font-bold text-[#1a1c29] truncate max-w-[150px]">{product.productName}</p>
                      <p className="text-[12px] text-gray-400">in {product.categoryName || 'Accessories'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    {/* Hardcoded sales data as placeholder since it's not in Swagger API */}
                    <p className="text-[14px] font-bold text-[#10b981]">13,153</p>
                    <p className="text-[12px] text-gray-400">in sales</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-[13px] text-gray-500">Loading products...</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-[20px]">
        <div className="flex-[1] bg-white rounded-[8px] p-[24px] border border-gray-200">
          <h3 className="text-[16px] font-bold text-[#1a1c29] mb-[20px]">Recent Transactions</h3>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="pb-[12px] text-[13px] text-gray-400 font-medium">Name</th>
                <th className="pb-[12px] text-[13px] text-gray-400 font-medium">Date</th>
                <th className="pb-[12px] text-[13px] text-gray-400 font-medium">Amount</th>
                <th className="pb-[12px] text-[13px] text-gray-400 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Jagarnath S.', date: '24.05.2023', amount: '$124.97', status: 'Paid', statusColor: 'bg-[#bbf7d0] text-[#16a34a]' },
                { name: 'Anand G.', date: '23.05.2023', amount: '$55.42', status: 'Pending', statusColor: 'bg-[#e2e8f0] text-[#475569]' },
                { name: 'Kartik S.', date: '23.05.2023', amount: '$89.90', status: 'Paid', statusColor: 'bg-[#bbf7d0] text-[#16a34a]' },
                { name: 'Rakesh S.', date: '22.05.2023', amount: '$144.94', status: 'Pending', statusColor: 'bg-[#e2e8f0] text-[#475569]' },
                { name: 'Anup S.', date: '22.05.2023', amount: '$70.52', status: 'Paid', statusColor: 'bg-[#bbf7d0] text-[#16a34a]' },
              ].map((tx, idx) => (
                <tr key={idx}>
                  <td className="py-[16px] text-[14px] font-semibold text-[#1a1c29]">{tx.name}</td>
                  <td className="py-[16px] text-[14px] text-gray-500">{tx.date}</td>
                  <td className="py-[16px] text-[14px] font-bold text-[#1a1c29]">{tx.amount}</td>
                  <td className="py-[16px]">
                    <span className={`px-[12px] py-[4px] rounded-[4px] text-[12px] font-medium ${tx.statusColor}`}>
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex-[1] bg-white rounded-[8px] p-[24px] border border-gray-200">
          <h3 className="text-[16px] font-bold text-[#1a1c29] mb-[20px]">Top Products by Units Sold</h3>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="pb-[12px] text-[13px] text-gray-400 font-medium">Name</th>
                <th className="pb-[12px] text-[13px] text-gray-400 font-medium text-right">Price</th>
                <th className="pb-[12px] text-[13px] text-gray-400 font-medium text-right">Units</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Men Grey Hoodie', price: '$49.90', units: 204 },
                { name: 'Women Striped T-Shirt', price: '$34.90', units: 155 },
                { name: 'Wome White T-Shirt', price: '$40.90', units: 120 },
                { name: 'Men White T-Shirt', price: '$49.90', units: 204 },
                { name: 'Women Red T-Shirt', price: '$34.90', units: 155 },
              ].map((prod, idx) => (
                <tr key={idx}>
                  <td className="py-[16px] flex items-center gap-[12px]">
                    <div className="w-[32px] h-[32px] bg-[#eff6ff] rounded-[4px]"></div>
                    <span className="text-[14px] font-semibold text-[#1a1c29]">{prod.name}</span>
                  </td>
                  <td className="py-[16px] text-[14px] text-gray-500 text-right">{prod.price}</td>
                  <td className="py-[16px] text-[14px] font-bold text-[#1a1c29] text-right">{prod.units}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
