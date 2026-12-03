import artwork01 from '@/assets/ntfs/NFT Artwork 01.png'
import artwork02 from '@/assets/ntfs/NFT Artwork 02.png'
import artwork03 from '@/assets/ntfs/NFT Artwork 03.png'
import artwork04 from '@/assets/ntfs/NFT Artwork 04.png'
import artwork05 from '@/assets/ntfs/NFT Artwork 05.png'
import artwork06 from '@/assets/ntfs/NFT Artwork 06.png'
import artwork07 from '@/assets/ntfs/NFT Artwork 07.png'
import artwork08 from '@/assets/ntfs/NFT Artwork 08.png'
import artwork09 from '@/assets/ntfs/NFT Artwork 09.png'
import artwork10 from '@/assets/ntfs/NFT Artwork 10.png'
import artwork11 from '@/assets/ntfs/NFT Artwork 11.png'
import artwork12 from '@/assets/ntfs/NFT Artwork 12.png'

const nftImages = [artwork01, artwork02, artwork03, artwork04, artwork05, artwork06, artwork07, artwork08, artwork09, artwork10, artwork11, artwork12]

export function nftImage(nftId: string, fallback: string) {
  const index = Number(nftId.replace('nft_', '')) - 1
  return nftImages[index] ?? fallback
}
