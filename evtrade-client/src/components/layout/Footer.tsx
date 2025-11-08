

export default function Footer() {
  return (
    <footer className="mt-12 border-t bg-white py-6">
      <div className="container mx-auto text-sm text-gray-600 flex items-center justify-between">
        <div>© {new Date().getFullYear()} SWD392 Marketplace</div>
        <div className="space-x-4">
          <a className="hover:text-primary-700" href="#">
            Privacy
          </a>
          <a className="hover:text-primary-700" href="#">
            Terms
          </a>
        </div>
      </div>
    </footer>
  );
}
