import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

interface GenreCardProps {
  genreName: string;
  backdropUrl: string;
  index: number;
}

const FALLBACK_IMAGE = 'https://images.pexels.com/photos/2873486/pexels-photo-2873486.jpeg?auto=compress&cs=tinysrgb&w=400';

export default function GenreCard({ genreName, backdropUrl, index }: GenreCardProps) {
  const imageUrl = backdropUrl || FALLBACK_IMAGE;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.03 }}
      whileHover={{ scale: 1.04, y: -4 }}
      whileTap={{ scale: 0.96 }}
    >
      <Link to={`/search?genre=${encodeURIComponent(genreName)}`} className="block">
        <div className="relative rounded-xl md:rounded-2xl overflow-hidden aspect-[4/3] cursor-pointer group">
          {/* Background image */}
          <img
            src={imageUrl}
            alt={genreName}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10 group-hover:from-black/70 transition-all" />
          {/* Accent glow on hover */}
          <div className="absolute inset-0 bg-accent-600/0 group-hover:bg-accent-600/15 transition-all" />

          {/* Title */}
          <div className="absolute inset-0 flex items-end p-3">
            <h3 className="text-sm md:text-base font-bold text-white leading-tight text-shadow">{genreName}</h3>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
