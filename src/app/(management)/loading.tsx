export default function ManagementLoading() {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-white">
      <div className="animate-spin h-12 w-12 rounded-full border-4 border-blue-500 border-t-transparent" />
      <p className="mt-4 text-sm text-gray-600">Loading...</p>
    </div>
  )
}