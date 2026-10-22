import { graphql, ChaingraphClient } from "chaingraph-ts";

// Public mainnet instance. It does not index chipnet, so a chipnet run needs CHAINGRAPH_URL
// pointing at a Chaingraph that does.
const defaultMainnetChaingraphUrl = "https://gql.chaingraph.pat.mn/v1/graphql";

function getChaingraphUrl(network: "mainnet" | "chipnet"){
  if(process.env.CHAINGRAPH_URL) return process.env.CHAINGRAPH_URL;
  if(network == "mainnet") return defaultMainnetChaingraphUrl;
  throw new Error("set CHAINGRAPH_URL to a Chaingraph instance indexing chipnet");
}

export async function queryAuthHead(tokenId:string, network: "mainnet" | "chipnet" = "mainnet"){
  const chaingraphClient = new ChaingraphClient(getChaingraphUrl(network));
  const queryReqAuthHead = graphql(`query authHead(
    $tokenId: bytea!
  ){
    transaction(
      where: {
        hash: {
          _eq: $tokenId
        }
      }
    ) {
      authchains {
        authhead {
          hash
        }
      }
    }
  }`);
  const result = await chaingraphClient.query(queryReqAuthHead, {tokenId: `\\x${tokenId}`});
  if(!result.data) throw new Error("No data returned from chaingraph");
  const resultTxId = result.data?.transaction[0]?.authchains[0]?.authhead?.hash;
  if(!resultTxId) throw new Error("No TxId returned from chaingraph");
  return resultTxId.slice(2);
}
