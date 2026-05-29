const RequestedInventories = ({
  mostReqestedInventories,
}: {
  mostReqestedInventories:
    | { inventory_id: number; inventory_name: string; total_quantity: number }[]
    | undefined
}) => {
  return (
    <div className="w-2/5 bg-white h-[50rem] overflow-y-auto p-4 rounded-lg shadow-sm text-blue-950">
      <div className="flex text-sm mb-4 justify-between">
        <h3>Most Requested Inventory</h3>
        <p>Time: Last 7 Days</p>
      </div>

      <table className="w-full border-collapse">
        <thead className="sticky top-0">
          <tr className="bg-white">
            <th className="py-2 border-b border-gray-200 text-[0.8rem] whitespace-nowrap">
              ITEM
            </th>
            <th className="py-2 border-b border-gray-200 text-[0.8rem] whitespace-nowrap">
              AMOUNT REQUESTED
            </th>
          </tr>
        </thead>
        <tbody>
          {mostReqestedInventories?.map((item) => (
            <tr key={item.inventory_id} className="hover:bg-gray-50">
              <td className="py-3 border-b border-gray-200 text-xs whitespace-nowrap">
                <div className="pl-20">{item.inventory_name}</div>
              </td>
              <td className="py-3 border-b border-gray-200 text-xs whitespace-nowrap">
                <div className="pl-20">{item.total_quantity}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default RequestedInventories
