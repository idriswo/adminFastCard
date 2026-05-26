import { PackageOpen } from 'lucide-react';

const Orders = () => {
  return (
    <div className="flex flex-col gap-[24px] h-full">
      <h1 className="text-[28px] font-bold text-[#1a1c29]">Orders</h1>

      <div className="flex-1 bg-white rounded-[8px] border border-gray-200 flex flex-col items-center justify-center p-[40px]">
        <div className="w-[80px] h-[80px] bg-gray-50 rounded-full flex items-center justify-center mb-[20px]">
          <PackageOpen size={40} className="text-gray-400" />
        </div>
        <h3 className="text-[20px] font-bold text-[#1a1c29] mb-[8px]">No Orders Yet</h3>
        <p className="text-[14px] text-gray-500 text-center max-w-[300px]">
          You currently don't have any orders. Once a customer places an order, it will appear here.
        </p>
      </div>
    </div>
  );
};

export default Orders;
