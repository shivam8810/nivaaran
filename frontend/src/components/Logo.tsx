export default function Logo({ className = "h-12 w-auto", dark = false }: { className?: string, dark?: boolean }) {
    return (
        <div className="flex items-center">
            <img
                src="/logo.png"
                alt="Nivaaran Logo"
                className={`object-contain ${className}`}
                style={{ maxHeight: '100%', width: 'auto' }}
            />
        </div>
    );
}
