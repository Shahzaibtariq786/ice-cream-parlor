function Loader({ message = "Loading..." }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-gray-600" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-pink-200 border-t-pink-600" />
      <span>{message}</span>
    </div>
  );
}

export default Loader;
