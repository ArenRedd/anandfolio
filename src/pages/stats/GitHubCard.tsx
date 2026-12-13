import { FaGithub } from "react-icons/fa6";
import type { CodingPlatformStat } from "@/types";
import { getStatsCopy } from "@data/personal";
import { newTabLabel } from "@data/ui";
import { fillTemplate } from "@utils/fillTemplate";
import { TEXT_PRIMARY } from "@/constants/theme";
import ContributionCalendar from "./ContributionCalendar";
import { WideProfileCard } from "./WideProfileCard";

const COPY = getStatsCopy().platforms.github;

interface GitHubCardProps {
   username: string;
   stats?: CodingPlatformStat;
}

/** GitHub profile card with the live contribution heatmap. */
const GitHubCard = ({ username, stats }: Readonly<GitHubCardProps>) => {
   return (
      <WideProfileCard
         area="github"
         icon={
            <FaGithub size={18} style={{ color: TEXT_PRIMARY }} aria-hidden />
         }
         label={COPY.label}
         color={TEXT_PRIMARY}
         meta={`@${username}`}
         href={stats?.url ?? `https://github.com/${username}`}
         linkLabel={newTabLabel(fillTemplate(COPY.profile_label, { username }))}
      >
         <ContributionCalendar username={username} />
      </WideProfileCard>
   );
};

export default GitHubCard;
