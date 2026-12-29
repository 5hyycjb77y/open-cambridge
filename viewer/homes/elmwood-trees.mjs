import { current } from "./identity.mjs";

// At Elmwood two inventory points have estimates only. A third has
// measured reaches that span the north wing. Keep the inventory, tree
// cards, original survey rows and the roots used for collision intact.
const revision="0cfbbc322cefc060990d77c5947163be7d0ecd800b48795983d8e5ea664c8ba8";

export function elmwoodTrees(inventory,shape) {
  if (!current || inventory?.sha256!==revision) return shape;
  const fitted=new Map();
  function fit(i,record,row,near,drawing) {
    const src=shape(i);
    if (inventory.records?.[i]?.join()===record && src?.row?.join()===row &&
        src.near?.join()===near) fitted.set(i,{...src,...drawing});
  }
  // 8045. The last six inches of the estimated cedar radius cross
  // the lower eave beside the two small windows.
  fit(27916,"-72141,-8889,0,298,H1548486,39217","25,12,6",undefined,{row:[25,12,5]});
  // 8086. Low returns are concentrated in the bed south of the
  // stable. The point itself is only .15 ft off the end wall.
  fit(27886,"-71650,-8699,0,283,H1548456,39187","25,12,6",undefined,{
    row:[25,5,4],near:[3,1,1,1,3,6,6,6,0,0,0,0,0,0,0,0],
    lean:[-.72,-2.5,2.42],
  });
  // Retain the magnolia's height and the reaches facing the court.
  // Lift the first branches on the roof side and narrow the bottom
  // tier where the survey finds the roof instead of low foliage.
  fit(27889,"-71332,-8382,0,242,H1548459,39190",
    "219,46,11,25,41,45,53,36,29,38,36,20,14,13,11,9,8",
    "25,41,45,53,36,29,38,36,0,12,12,0,0,12,12,0",{
      row:[219,46,16,25,41,45,53,36,29,38,36,14,14,13,11,9,8],
      near:[25,41,29,18,16,29,38,36,0,12,12,0,0,12,12,0],
    });
  return fitted.size ? i=>fitted.get(i) ?? shape(i) : shape;
}
